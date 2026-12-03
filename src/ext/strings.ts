import { AGENT_RULES_REL_PATH, SUPPORTED_FORMAT_VERSIONS } from '../core/template';

/** Centralized user-facing strings (EN). l10n-ready: swap this module later. */
export const S = {
  hoverSourceSuffix: (fileName: string) => `— ${fileName}`,
  hoverEditNote: 'Edit note',
  hoverOpenFile: (fileName: string) => `Open ${fileName}`,
  pickDepPlaceholder: 'Select a dependency',
  noWorkspace: 'Depos: open a folder first.',
  noPackageJson: 'Depos: no package.json found in this workspace folder.',
  noManifest: 'Depos: no supported dependency manifest found in this workspace folder.',
  noNotesFile: (fileName: string) => `Depos: no ${fileName} found. Use "Add/Edit Dependency Note" to create one.`,
  formatted: (fileName: string) => `Depos: ${fileName} formatted.`,
  alreadyCanonical: (fileName: string) => `Depos: ${fileName} is already in canonical form.`,
  decorationsOn: 'Depos: note markers on.',
  decorationsOff: 'Depos: note markers off.',
  aiSetupDone: (files: string) => `Depos: AI instructions written to ${files}.`,
  aiSetupPickPlaceholder: 'Write dependency-notes format instructions into…',
  coveragePlaceholder: (documented: number, total: number) =>
    `Documentation coverage: ${documented}/${total} dependencies documented`,
  coverageDocumented: 'Documented',
  coverageUndocumented: 'Undocumented — pick to add a note',
  duplicateSection: (name: string, firstLine: number) =>
    `"${name}" is already defined at line ${firstLine} — only the first section is read.`,
  // The notes directory from before Pacmon became Depos: .pacmon/.
  shadowedNotesFile: (current: string) =>
    `Ignored: ${current} is read instead of this file. Move what is still needed there, then delete this file.`,
  moveNotesSuggest:
    'Depos: this repository keeps its notes in .pacmon/, their directory from before Pacmon became Depos. Move them to .depos/ once everyone working in it has updated.',
  moveNotesAction: 'Move Notes to .depos/',
  moveNotesNone: 'Depos: no .pacmon/ directory in this workspace — the notes are already in .depos/.',
  moveNotesConflict: (paths: string) =>
    `Depos: a .depos/ directory already exists beside ${paths}. Merge the two by hand, then run Move Notes to .depos/ again.`,
  moveNotesConfirm: (count: number) =>
    `Move ${count === 1 ? 'the .pacmon/ directory' : `${count} .pacmon/ directories`} to .depos/? Versions from before Depos read .pacmon/ only: move once everyone working here has updated.`,
  moveNotesDone: (count: number) => `Depos: moved ${count === 1 ? '1 directory' : `${count} directories`} to .depos/.`,
  // Sections whose package is not in package.json: a marker before the heading, not a diagnostic.
  orphanGlyph: '⚠︎',
  orphanHover: (name: string) =>
    `**${name}** is not in the dependency manifest. Removed? The notes can stay — agents mark it \`status: removed\`.`,
  orphanHoverTypo: (name: string, guess: string) =>
    `**${name}** is not in the dependency manifest — did you mean **${guess}**?`,
  orphanHoverRemoved: (name: string) =>
    `**${name}** is not in the dependency manifest — marked removed, kept on purpose.`,
  willUpdate: 'exists — block will be updated',
  willCreate: 'will be created',
  addNoteTitle: (name: string) => `Note for ${name}`,
  editNoteTitle: (name: string) => `Edit note for ${name}`,
  addNotePrompt: (fileName: string) =>
    `Saved to ${fileName} — you stay right here. Leave empty + Enter to open the file for a longer note.`,
  addNotePlaceholder: 'Why this package is here — one line is enough',
  noteSaved: (name: string, fileName: string) => `Depos: note for ${name} saved to ${fileName}.`,
  peekHint: (fileName: string) => `Depos: editing ${fileName} in place — Esc closes, Ctrl+S saves.`,
  // Side panel (depos.noteEntry = "panel")
  panelTitle: (name: string) => (name ? `Note — ${name}` : 'Dependency Note'),
  panelPlaceholder:
    'Why is this package here, and what must the next person know? Plain text — the first line shows next to the dependency.',
  panelHumanNotes: 'Your note',
  panelAgentNotes: 'Agent notes',
  panelAgentHelp:
    `Written by AI agents as "- key: value" lines (rules in ${AGENT_RULES_REL_PATH}). Edit if you must; agents revise these as they work.`,
  panelAgentPlaceholder: '- purpose: …',
  panelOpenFile: 'Open notes file',
  panelSaving: 'Saving…',
  panelSavedAt: (time: string) => `Saved ${time}`,
  panelEmptyHuman: 'Nothing written yet — click to write.',
  panelEmptyAgent: 'No agent notes yet — click to add.',
  panelEditHint: 'Saves as you type · Esc when done',
  panelTargetSuffix: (fileName: string) => `→ ${fileName}`,
  // Clickable note affordances on package.json lines (depos.noteButtons)
  buttonAdd: 'Add note',
  buttonEdit: 'Edit note',
  buttonTooltip: (name: string) => `Depos: write the dependency note for ${name}`,
  // Depos view (activity bar)
  viewTitle: 'Depos — Dependency Notes',
  viewGroupTargets: 'Click targets',
  viewTargetsLede: 'How you open a dependency’s note from its manifest. Right-click always works too.',
  viewGroupActions: 'Actions',
  viewGroupWeb: 'Organization',
  viewWebSignedOut: (host: string | undefined) =>
    `Not signed in${host ? ` to ${host}` : ''}. Sign in to use your organization's notes and allowlist in the folders it has added.`,
  viewWebSignedIn: (host: string) => `Signed in to ${host}.`,
  viewWebInvalidUrl: 'depos.url is not a valid address. Fix it in Settings.',
  viewWebSignIn: 'Sign in',
  viewWebSignInHelp: 'Opens your browser. You check the code and approve the sign-in there.',
  viewWebShow: 'Show connection',
  viewWebShowHelp: 'Who you are signed in as, and the organization of each folder.',
  viewWebSignOut: 'Sign out',
  viewWebSignOutHelp: 'Ends the sign-in in this editor and on the server, and removes the local copy of your organization’s notes and allowlist results.',
  viewOpenNotes: (fileName: string) => `Open ${fileName}`,
  viewOpenPackage: 'Open dependency manifest',
  viewOpenPackageHelp: 'The JavaScript, Rust, JVM, Elixir, Gleam, Zig, Python, Ruby, PHP/Composer, Go, .NET/NuGet, vcpkg, or Conan manifest these notes describe.',
  viewSearch: 'Search dependencies…',
  viewSearchHelp: 'Every dependency in one list, documented or not — pick one to open its note.',
  viewGroupCoverage: 'Coverage',
  viewCoverageRatio: (documented: number, total: number) => `${documented} of ${total}`,
  viewCoverageEmpty: 'Open a dependency manifest to see its dependencies here.',
  viewCoverageAllDone: 'Every dependency has a note.',
  viewCoverageMissing: (n: number) =>
    n === 1 ? '1 dependency has no note yet.' : `${n} dependencies have no note yet.`,
  viewCoverageNoDeps: 'This manifest has no supported direct dependencies.',
  viewFormat: 'Format notes file',
  viewAiSetup: 'Set up AI instructions',
  viewOpenNotesHelp: 'The ecosystem-specific notes file for the active manifest.',
  viewFormatHelp: 'Sort sections and canonicalize headings. Prose untouched.',
  viewAiSetupHelp: `Write ${AGENT_RULES_REL_PATH} — the rules agents follow — and point AGENTS.md, CLAUDE.md and friends at it.`,
  viewOtherEntry: (value: string) => `Currently set to "${value}" in your settings.`,
  viewNoteEntry: 'Note editor',
  viewMarkers: 'Note markers',
  viewNoteEntryHelp: 'Where a note is written when you open one from a dependency manifest.',
  viewMarkersHelp: (fileName: string) =>
    `End-of-line hint on dependencies that already have a note in ${fileName}.`,
  viewInlineSource: 'Inline note source',
  viewInlineSourceHelp:
    'Which layer of a note shows next to the dependency and leads its hover. Every note has two: what people write under the heading, and the “Agent notes” block AI agents fill in. The hover always shows both.',
  buttonLabel: (id: string): string =>
    (({
      iconLeft: 'Icon before the dependency',
      link: 'The package name',
      codelens: 'Line above the dependency',
      inlayHint: 'Chip at end of line',
      lightbulb: 'Lightbulb on the cursor line',
    }) as Record<string, string>)[id] ?? id,
  viewTargetsCount: (on: number, total: number) => `${on} of ${total}`,
  viewReset: 'Reset to defaults',
  viewOpenSettings: 'Open Depos settings',
  buttonGesture: (id: string): string =>
    (({
      iconLeft: 'click',
      link: 'Ctrl+click',
      codelens: 'click',
      inlayHint: 'Ctrl+click',
      lightbulb: 'two clicks',
    }) as Record<string, string>)[id] ?? '',
  buttonHelp: (id: string): string =>
    (({
      iconLeft:
        'The Depos mark before the dependency — filled when it has a note, hollow when it does not. The mouse turns into a hand over it.',
      link: 'The package name itself opens its note. Adds nothing to the file.',
      codelens: 'Unmissable — and it roughly doubles the apparent height of the manifest.',
      inlayHint: 'Spelled out at the end of the line, where it competes with the note preview.',
      lightbulb: 'The quietest option: nothing is drawn until the cursor is on the line.',
    }) as Record<string, string>)[id] ?? '',
  settingChoiceHelp: (key: string, value: string): string =>
    (({
      'noteEntry:panel': 'A note editor beside the dependency manifest (default).',
      'noteEntry:peek': 'An embedded editor below the dependency line.',
      'noteEntry:input': 'A one-line input box; longer notes open the file.',
      'noteEntry:inputBeside': 'Like input, but the file opens in a split beside the manifest.',
      'noteEntry:comments': 'Experimental: a comment thread on the line.',
      'decorations:preview': 'Show the first line of the note at end of line.',
      'decorations:badge': 'Show a plain marker instead of the note text.',
      'decorations:off': 'No end-of-line hint at all.',
      'inlineSource:human-first': 'What people wrote; the agent’s purpose line when there is none.',
      'inlineSource:ai-first': 'The agent’s purpose line; what people wrote when there is none.',
      'inlineSource:human-only': 'Only what people wrote.',
      'inlineSource:ai-only': 'Only what agents wrote.',
    }) as Record<string, string>)[`${key}:${value}`] ?? '',
  wrongHeadingLevel: (name: string) => `"${name}" is a dependency — write "## ${name}" so tools find this note.`,
  missingSpaceAfterHashes: (name: string) => `Missing space: write "## ${name}".`,
  unknownAgentKey: (key: string) => `Unknown field "${key}:" — keep it as "note:" or remove it. Fields: ${AGENT_RULES_REL_PATH}`,
  unknownAgentKeySuggest: (key: string, suggestion: string) => `Unknown field "${key}:" — did you mean "${suggestion}:"?`,
  emptyAgentValue: (key: string) => `"${key}:" is empty — remove the line.`,
  badAgentValue: (key: string, expected: string) => `"${key}:" expects ${expected}.`,
  fixRenameKey: (key: string) => `Change to "${key}:"`,
  fixKeepAsNote: 'Keep it as "- note: …"',
  fixRemoveLine: 'Remove this line',
  fixAllTitle: (n: number) => (n === 1 ? 'Depos: fix 1 agent-notes field' : `Depos: fix ${n} agent-notes fields`),
  // Problems made visible: inline text, code lens, status bar, panel
  problemCount: (n: number) => (n === 1 ? '1 problem' : `${n} problems`),
  inlineProblemPrefix: '⚠︎ ',
  lensProblems: (n: number) => `$(warning) ${n === 1 ? '1 problem' : `${n} problems`} in this block — show`,
  lensFixable: (n: number, fixable: number) =>
    `$(warning) ${n === 1 ? '1 problem' : `${n} problems`} in this block — fix ${fixable === n ? 'all' : String(fixable)}`,
  statusProblems: (n: number) =>
    `Depos: ${n === 1 ? '1 problem' : `${n} problems`} in the agent notes of this file — click to open Problems.`,
  panelProblemsHeader: (n: number) => (n === 1 ? '1 problem in the agent notes:' : `${n} problems in the agent notes:`),
  panelProblemUnknown: (line: number, key: string) => `line ${line}: "${key}:" is not a field`,
  panelProblemSuggest: (line: number, key: string, suggestion: string) => `line ${line}: "${key}:" → "${suggestion}:"?`,
  panelProblemEmpty: (line: number, key: string) => `line ${line}: "${key}:" has no value`,
  panelProblemBad: (line: number, key: string, expected: string) => `line ${line}: "${key}:" expects ${expected}`,
  panelFix: 'Fix',
  missingFrontmatter: 'No frontmatter — "Format DEPENDENCY-NOTES.md" adds it.',
  unknownFormat: (version: string) =>
    `Unknown format "${version}" — this version of Depos reads ${SUPPORTED_FORMAT_VERSIONS.join(' and ')}.`,
  missingEcosystem: 'Format dependency-notes/2 requires an "ecosystem" field.',
  wrongEcosystem: (actual: string, expected: string) =>
    `This notes path belongs to ${expected}, but frontmatter says ${actual}.`,
  missingTitle: 'No "# Dependency Notes" title — "Format DEPENDENCY-NOTES.md" adds it.',
  wrongTitle: 'The title is "# Dependency Notes".',
  extraTitle: 'Only one "#" heading, "# Dependency Notes" — make this plain text.',
  strayHeading: 'Only "### Agent notes" may head a section — make this plain text.',
  strayHeadingAgent: 'Did you mean "### Agent notes"?',
  strayHeadingGenerated: '"### Generated" is reserved for tools — nothing writes it yet.',
  removedButPresent: (name: string) => `"${name}" is in the dependency manifest — remove "status: removed".`,
  fixTitle: 'Change to "# Dependency Notes"',
  fixAgentHeading: 'Change to "### Agent notes"',
  fixPlainText: 'Make it plain text',
  fixHeading: (name: string) => `Change to "## ${name}"`,
  runFormat: 'Format the file (Depos)',
  // Depos (depos.url): the optional organization connection.
  webUrlPrompt: 'Address of your Depos server',
  webUrlPlaceholder: 'https://depos.dev',
  webUrlInvalid: 'Depos: depos.url is not a valid http or https address.',
  webUrlInsecure: 'Depos: depos.url must use https. Plain http is allowed only for localhost.',
  webSignInCode: (code: string) =>
    `Depos: approve the sign-in in your browser. Check that the page shows the code ${code}.`,
  webOpenBrowser: 'Open browser',
  webWaiting: (code: string) => `Depos: waiting for approval in the browser (code ${code})`,
  webSignedIn: (name: string, email: string) => `Depos: signed in as ${name} (${email}).`,
  webDenied: 'Depos: the sign-in was denied in the browser.',
  webExpired: 'Depos: the sign-in code expired. Run "Depos: Sign In" again.',
  webSignedOut: 'Depos: signed out.',
  webNotSignedIn: 'Depos: not signed in.',
  webSessionExpired: 'Depos: your sign-in has ended. Sign in again.',
  webSignIn: 'Sign in',
  webUnreachable: (origin: string) => `Depos: could not reach ${origin}.`,
  webFolderOrg: (folder: string, org: string, repo: string) => `${folder}: organization ${org} (${repo})`,
  webFolderNoOrg: (folder: string, repo: string) =>
    `${folder}: ${repo} is not added to any of your organizations`,
  webFolderNoRemote: (folder: string) => `${folder}: no GitHub remote`,
  // Org mode: the notes in Depos are the notes (docs/format.md, "The organization layer").
  orgDiagSource: 'Depos (organization)',
  orgDenied: (name: string, org: string) => `${name} is denied in ${org}.`,
  orgOutdated: (name: string, org: string, installed: string, latest: string, behind: string) =>
    `${name} ${installed} is ${behind} behind the newest version, ${latest}. The version rule of ${org} does not allow this.`,
  orgResultOutdated: 'Outdated',
  orgOutdatedLine: 'Version rule: not met',
  orgDeniedVersion: (name: string, org: string) => `The installed version of ${name} is denied in ${org}.`,
  orgResultDeniedVersion: 'Denied version',
  orgDeniedVersionLine: 'Installed version: denied',
  orgVulnerable: (name: string, org: string) =>
    `The installed version of ${name} has a known vulnerability of critical or high severity. The vulnerability rule of ${org} does not allow this.`,
  orgResultVulnerable: 'Vulnerable',
  orgVulnerableLine: 'Installed version: known critical or high vulnerability',
  orgBehind: { major: 'a major version', minor: 'a minor version', patch: 'a patch version' } as Record<string, string>,
  orgVersionLine: (installed: string | null, latest: string | null, behind: string | undefined) =>
    [
      installed && `Installed at last scan: ${installed}`,
      latest && `Latest: ${latest}${behind ? ` (${behind} behind)` : ''}`,
    ]
      .filter(Boolean)
      .join(' · '),
  orgRiskLevel: { high: 'High', medium: 'Medium', low: 'Low', unknown: 'Unknown' } as Record<string, string>,
  orgRiskLine: (level: string, version: string) => `Risk: ${level} (${version})`,
  orgRiskBadge: (level: string) => `${level} risk`,
  orgBadgeDepos: 'Depos',
  orgResultAllowed: 'Allowed',
  orgResultDenied: 'Denied',
  orgResultUnlisted: 'Not reviewed',
  orgAllowlistLine: (result: string) => `Allowlist: ${result}`,
  orgReceived: (time: string) => `Updated from Depos at ${time}`,
  orgOpenWeb: 'Open in Depos',
  orgNotesLabel: (org: string) => `notes of ${org} in Depos`,
  orgMcpLabel: (folder: string) => `Depos notes (${folder})`,
  orgNotesGone: 'These organization notes are no longer available. Sign in again, or open the notes file of the repository.',
  orgModeNotesFile: (org: string) =>
    `You are signed in, so Depos uses the notes of ${org}. This file is no longer used: delete it from the repository.`,
  orgNoteReadOnly: 'Only organization admins can change these notes.',
  orgNoteNotConnected: 'This repository is not added to an organization in Depos.',
  orgNoteSaveFailed: 'Depos: the note could not be saved to your organization. Try again.',
  orgNoteDropped: (count: number) =>
    `Depos: ${count} ${count === 1 ? 'line' : 'lines'} of the agent notes ${count === 1 ? 'is' : 'are'} not a field and ${count === 1 ? 'was' : 'were'} not saved. An organization note keeps "- key: value" lines only.`,
};
