/**
 * What every lockfile reader has in common. A lockfile adds a version to a
 * dependency a manifest declares; it never adds a dependency, so lockfiles are
 * not part of the notes format. A reader that can also lists every package the
 * lockfile installs (`packages`), so a caller can tell the transitive ones from
 * those a manifest declares.
 *
 * One reader per ecosystem (`npm-lockfile.ts`, `python-lockfile.ts`); finding
 * the file that covers a manifest is the same work for all of them.
 */

/** One package a lockfile installs from its registry, at one version. */
export interface LockedPackage {
  name: string
  version: string
}

export interface Lockfile {
  /** The installed version, or undefined when the lockfile does not give one for this dependency. */
  resolve(manifestPath: string, name: string, versionSpec: string | undefined): string | undefined;
  /**
   * Every package the lockfile installs from the registry, direct or not, once per
   * version. Workspace packages, links, and git or file sources are left out.
   * Undefined for a reader that does not list them yet.
   */
  packages?(): LockedPackage[];
  /**
   * What each installed package depends on, by `packageId`: each package's
   * dependencies (optional ones too) as the lockfile resolved them. Peer
   * dependencies, workspace packages, links, and git or file sources are left
   * out. Undefined for a reader that does not read them yet.
   */
  dependencyGraph?(): ReadonlyMap<string, readonly string[]>;
}

/** A package's key in `dependencyGraph`: `name@version`. */
export function packageId(name: string, version: string): string {
  return `${name}@${version}`;
}

/** Adds an edge once. */
export function addEdge(graph: Map<string, string[]>, from: string, to: string): void {
  const children = graph.get(from);
  if (!children) graph.set(from, [to]);
  else if (!children.includes(to)) children.push(to);
}

/** Each name and version once, in the order first seen. */
export function uniquePackages(packages: Iterable<LockedPackage>): LockedPackage[] {
  const seen = new Map<string, LockedPackage>();
  for (const pkg of packages) {
    const key = `${pkg.name}@${pkg.version}`;
    if (!seen.has(key)) seen.set(key, pkg);
  }
  return [...seen.values()];
}

export function baseName(path: string): string {
  return path.slice(path.lastIndexOf('/') + 1);
}

export function directoryOf(path: string): string {
  const slash = path.lastIndexOf('/');
  return slash === -1 ? '' : path.slice(0, slash);
}

/** The manifest's directory, relative to the lockfile's; undefined when the lockfile is not an ancestor. */
export function relativeDirectory(lockfilePath: string, manifestPath: string): string | undefined {
  const lockfileDir = directoryOf(lockfilePath);
  const manifestDir = directoryOf(manifestPath);
  if (lockfileDir === '') return manifestDir;
  if (manifestDir === lockfileDir) return '';
  return manifestDir.startsWith(`${lockfileDir}/`) ? manifestDir.slice(lockfileDir.length + 1) : undefined;
}

export function isLockfilePathIn(names: readonly string[], path: string): boolean {
  return names.includes(baseName(path));
}

/** The lockfile that covers a manifest: the closest one at or above its directory, in `names` order. */
export function lockfileForIn(
  names: readonly string[],
  manifestPath: string,
  paths: ReadonlySet<string>,
): string | undefined {
  let directory = directoryOf(manifestPath);
  for (;;) {
    for (const name of names) {
      const candidate = directory ? `${directory}/${name}` : name;
      if (paths.has(candidate)) return candidate;
    }
    if (directory === '') return undefined;
    directory = directoryOf(directory);
  }
}
