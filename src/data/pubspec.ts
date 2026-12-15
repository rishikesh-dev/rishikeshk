type CaretVersion = `^${string}`;

// Read scalar caret constraints from the top-level dependencies block in a Flutter snapshot.
const snapshotPath = 'src/data/pubspec.yaml';

export function readCaretVersions(source: string | undefined, names: readonly string[]): Map<string, CaretVersion> {
  if (source === undefined) {
    throw new Error(`${snapshotPath}: missing Journeo pubspec snapshot. Add the original file with its dependencies block.`);
  }

  const versions = new Map<string, CaretVersion>();
  let inDependencies = false;
  let entryIndent: number | undefined;

  for (const line of source.replace(/^\uFEFF/, '').split(/\r?\n/)) {
    if (/^\s*(?:#.*)?$/.test(line)) continue;
    const indent = line.length - line.trimStart().length;
    if (indent === 0) {
      inDependencies = /^dependencies:\s*(?:#.*)?$/.test(line);
      entryIndent = undefined;
      continue;
    }
    if (!inDependencies) continue;

    entryIndent ??= indent;
    if (indent !== entryIndent) continue;
    const entry = line.trim().match(/^([a-z][a-z0-9_]*):\s*(["']?)(\^\d+\.\d+\.\d+(?:-[\w.-]+)?(?:\+[\w.-]+)?)\2\s*(?:#.*)?$/);
    if (entry) versions.set(entry[1], entry[3] as CaretVersion);
  }

  if (!versions.size) {
    throw new Error(`${snapshotPath}: expected at least one caret-version entry in the top-level dependencies block. Check the key, space indentation, and versions.`);
  }
  const missing = names.filter((name) => !versions.has(name));
  if (missing.length) {
    throw new Error(`${snapshotPath}: required dependencies are missing or lack valid caret versions: ${missing.join(', ')}.`);
  }

  return versions;
}
