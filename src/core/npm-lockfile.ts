import { parse as parseYaml } from 'yaml';
import { baseName, directoryOf, isLockfilePathIn, type LockedPackage, type Lockfile, lockfileForIn, relativeDirectory, uniquePackages } from './lockfile';

/**
 * The installed version of a project's direct npm dependencies, read from its
 * lockfile, and every package the lockfile installs. What every reader shares —
 * the interface and the path helpers — is in `lockfile.ts`.
 */

/** In the order they win when a directory holds more than one. */
export const NPM_LOCKFILE_NAMES = ['pnpm-lock.yaml', 'yarn.lock', 'npm-shrinkwrap.json', 'package-lock.json'] as const;

export type NpmLockfile = Lockfile;

const SEMVER = /^\d+\.\d+\.\d+[^\s@]*$/;
const ALIASED_SEMVER = /@(\d+\.\d+\.\d+[^\s@]*)$/;

/** A plain version, also from an alias (`npm:other@1.2.3`). `link:`, `file:` and git sources have none. */
function plainVersion(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  if (SEMVER.test(raw)) return raw;
  return ALIASED_SEMVER.exec(raw)?.[1];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isNpmLockfilePath(path: string): boolean {
  return isLockfilePathIn(NPM_LOCKFILE_NAMES, path);
}

/** The lockfile that covers a manifest: the closest one at or above its directory. */
export function npmLockfileFor(manifestPath: string, paths: ReadonlySet<string>): string | undefined {
  return lockfileForIn(NPM_LOCKFILE_NAMES, manifestPath, paths);
}

/** A package-lock entry's `resolved`: absent (older files, bundled packages) or a registry tarball. Git and file sources are not. */
function fromRegistry(resolved: unknown): boolean {
  return resolved === undefined || (typeof resolved === 'string' && /^https?:\/\//.test(resolved));
}

/** Deeper than any real install; keeps a hostile file from exhausting the stack. */
const MAX_V1_DEPTH = 200;

/** Lockfile v1 nests each package's own copies under its `dependencies`. */
function collectV1(dependencies: Record<string, unknown>, found: LockedPackage[], depth: number): void {
  if (depth > MAX_V1_DEPTH) return;
  for (const [key, entry] of Object.entries(dependencies)) {
    if (!isRecord(entry)) continue;
    const version = fromRegistry(entry.resolved) ? plainVersion(entry.version) : undefined;
    if (version) {
      // An alias (`"alias": { "version": "npm:real-package@2.0.0" }`) installs the real package.
      const real = typeof entry.version === 'string' ? /^npm:(.+)@[^@]+$/.exec(entry.version)?.[1] : undefined;
      found.push({ name: real ?? key, version });
    }
    if (isRecord(entry.dependencies)) collectV1(entry.dependencies, found, depth + 1);
  }
}

const NODE_MODULES = 'node_modules/';

function parsePackageLock(lockfilePath: string, text: string): NpmLockfile {
  const lock: unknown = JSON.parse(text);
  if (!isRecord(lock)) throw new Error('Not an npm lockfile.');
  const { packages, dependencies } = lock;

  // Lockfile v2 and v3: keyed by install path, so a name is looked up as Node finds it,
  // from the project's own node_modules up to the lockfile's.
  if (isRecord(packages)) {
    return {
      resolve(manifestPath, name) {
        let directory = relativeDirectory(lockfilePath, manifestPath);
        if (directory === undefined) return undefined;
        for (;;) {
          const entry = packages[directory ? `${directory}/node_modules/${name}` : `node_modules/${name}`];
          if (isRecord(entry)) return plainVersion(entry.version);
          if (directory === '') return undefined;
          directory = directoryOf(directory);
        }
      },
      packages() {
        const found: LockedPackage[] = [];
        for (const [path, entry] of Object.entries(packages)) {
          // The root (`""`) and the workspaces' own directories are projects, not installs.
          const at = path.lastIndexOf(NODE_MODULES);
          if (at === -1 || !isRecord(entry) || entry.link === true || !fromRegistry(entry.resolved)) continue;
          const version = plainVersion(entry.version);
          if (!version) continue;
          // An alias's directory is its alias; `name` is the package it installs.
          found.push({ name: typeof entry.name === 'string' ? entry.name : path.slice(at + NODE_MODULES.length), version });
        }
        return uniquePackages(found);
      },
    };
  }

  // Lockfile v1: one project, keyed by name.
  if (isRecord(dependencies)) {
    return {
      resolve(manifestPath, name) {
        if (relativeDirectory(lockfilePath, manifestPath) !== '') return undefined;
        const entry = dependencies[name];
        return isRecord(entry) ? plainVersion(entry.version) : undefined;
      },
      packages() {
        const found: LockedPackage[] = [];
        collectV1(dependencies, found, 0);
        return uniquePackages(found);
      },
    };
  }
  throw new Error('Not an npm lockfile.');
}

const PNPM_SECTIONS = ['dependencies', 'devDependencies', 'optionalDependencies'] as const;

/** YAML parsing holds the thread: about 0.6 seconds per MB, so a server does not parse more than this. */
const MAX_PNPM_HEAD_LENGTH = 4 * 1024 * 1024;

/** `1.2.3(react@18.0.0)` (lockfile 6 and later) or `1.2.3_react@18.0.0` (before): the peers are not the version. */
function pnpmVersion(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  return plainVersion(raw.replace(/[(_].*$/, ''));
}

/**
 * One key of the `packages:` section: `name@1.2.3` (lockfile 9), `/name@1.2.3(peer@1.0.0)`
 * (6 to 8), or `/name/1.2.3_peer@1.0.0` (before 6). A git, tarball or file source has no
 * plain version, so it gives nothing.
 */
function pnpmPackageOf(key: string, slashForm: boolean): LockedPackage | undefined {
  const path = key.startsWith('/') ? key.slice(1) : key;
  if (slashForm) {
    const parts = path.split('/');
    const nameParts = path.startsWith('@') ? 2 : 1;
    if (parts.length !== nameParts + 1) return undefined;
    const version = pnpmVersion(parts[nameParts]);
    return version ? { name: parts.slice(0, nameParts).join('/'), version } : undefined;
  }
  const base = path.replace(/\(.*$/, '');
  const at = base.lastIndexOf('@');
  if (at <= 0) return undefined;
  const version = plainVersion(base.slice(at + 1));
  return version ? { name: base.slice(0, at), version } : undefined;
}

/**
 * The packages section, read by line: it is most of the file, and YAML parsing it
 * would hold the thread (see MAX_PNPM_HEAD_LENGTH). Its keys are the only lines
 * indented by exactly two spaces; the section ends at the next top-level key.
 */
function pnpmPackages(section: string, slashForm: boolean): LockedPackage[] {
  const found: LockedPackage[] = [];
  const lines = section.split(/\r?\n/);
  for (const line of lines.slice(1)) {
    if (line !== '' && !line.startsWith(' ') && !line.startsWith('#')) break;
    const match = /^ {2}(['"]?)([^\s'"].*?)\1:\s*$/.exec(line);
    if (!match) continue;
    const pkg = pnpmPackageOf(match[2]!, slashForm);
    if (pkg) found.push(pkg);
  }
  return uniquePackages(found);
}

function parsePnpmLock(lockfilePath: string, text: string): NpmLockfile {
  // The direct dependencies come before the `packages:` section, which is most of the file.
  const end = text.search(/^packages:/m);
  const head = end === -1 ? text : text.slice(0, end);
  if (head.length > MAX_PNPM_HEAD_LENGTH) throw new Error('The pnpm lockfile lists too many projects.');
  const lock: unknown = parseYaml(head);
  if (!isRecord(lock) || lock.lockfileVersion === undefined) throw new Error('Not a pnpm lockfile.');
  // A project without workspaces has no `importers`: the file itself is the one importer.
  const importers = isRecord(lock.importers) ? lock.importers : { '.': lock };
  // Before lockfile 6 a package key is `/name/version`.
  const slashForm = Number.parseFloat(String(lock.lockfileVersion)) < 6;

  return {
    resolve(manifestPath, name) {
      const directory = relativeDirectory(lockfilePath, manifestPath);
      if (directory === undefined) return undefined;
      const importer = importers[directory === '' ? '.' : directory];
      if (!isRecord(importer)) return undefined;
      for (const section of PNPM_SECTIONS) {
        const dependencies = importer[section];
        if (!isRecord(dependencies) || !Object.hasOwn(dependencies, name)) continue;
        const entry = dependencies[name];
        return pnpmVersion(isRecord(entry) ? entry.version : entry);
      }
      return undefined;
    },
    packages() {
      return end === -1 ? [] : pnpmPackages(text.slice(end), slashForm);
    },
  };
}

function unquote(value: string): string {
  return value.replace(/^"|"$/g, '');
}

/**
 * Yarn keys a package by every `name@range` that resolved to it, for all workspaces at
 * once, so the declared range is what finds it. Read by line: v1 is not YAML, and
 * Berry's entries share this shape (`name@npm:range`, `version: 1.2.3`).
 */
function parseYarnLock(text: string): NpmLockfile {
  if (!text.includes('# yarn lockfile v1') && !/^__metadata:/m.test(text)) throw new Error('Not a Yarn lockfile.');
  const versions = new Map<string, string>();
  const installed: LockedPackage[] = [];
  let keys: string[] = [];
  for (const line of text.split(/\r?\n/)) {
    if (line === '' || line.startsWith('#')) continue;
    if (!line.startsWith(' ')) {
      keys = line.endsWith(':') ? line.slice(0, -1).split(/,\s*/).map(unquote) : [];
      continue;
    }
    const match = /^ {2}version:? "?([^"\s]+)"?$/.exec(line);
    if (!match) continue;
    const version = plainVersion(match[1]);
    if (version) {
      for (const key of keys) versions.set(key, version);
      const name = keys[0] === undefined ? undefined : yarnRegistryName(keys[0]);
      if (name) installed.push({ name, version });
    }
    keys = [];
  }
  return {
    resolve(_manifestPath, name, versionSpec) {
      if (!versionSpec) return undefined;
      return versions.get(`${name}@${versionSpec}`) ?? versions.get(`${name}@npm:${versionSpec}`);
    },
    packages() {
      return uniquePackages(installed);
    },
  };
}

/** A range that does not come from the registry: a workspace, a link, a patch, git, a tarball URL, a path, or GitHub's `user/repo`. */
const YARN_NON_REGISTRY = /^(?:workspace|link|portal|file|patch|exec|git|git\+[a-z]+|github|gitlab|bitbucket|https?):|^[^@:]*\//;

/** The package a Yarn key installs (`name@range`, `@scope/name@npm:range`, `alias@npm:real@range`), or undefined when it is not from the registry. */
function yarnRegistryName(key: string): string | undefined {
  const at = key.indexOf('@', 1);
  if (at === -1) return undefined;
  const range = key.slice(at + 1);
  if (YARN_NON_REGISTRY.test(range)) return undefined;
  return /^npm:(@?[^@]+)@/.exec(range)?.[1] ?? key.slice(0, at);
}

/** Throws when the text is not a lockfile of the kind its name says. */
export function parseNpmLockfile(lockfilePath: string, text: string): NpmLockfile {
  const name = baseName(lockfilePath);
  if (name === 'pnpm-lock.yaml') return parsePnpmLock(lockfilePath, text);
  if (name === 'yarn.lock') return parseYarnLock(text);
  return parsePackageLock(lockfilePath, text);
}
