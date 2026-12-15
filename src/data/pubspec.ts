type CaretVersion = `^${string}`;

// Read scalar caret constraints from the top-level dependencies block in a Flutter snapshot.
export function readCaretVersions(source: string): Map<string, CaretVersion> {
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

  return versions;
}
