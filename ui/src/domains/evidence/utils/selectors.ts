export const outputPreviewLines = 12;

export const selectResult = (exitCode: number | null | undefined): 'passing' | 'failing' | 'unknown' =>
  exitCode === null || exitCode === undefined ? 'unknown' : exitCode === 0 ? 'passing' : 'failing';

export const selectResultIcon = (result: 'passing' | 'failing' | 'unknown'): 'check' | 'close' =>
  result === 'passing' ? 'check' : 'close';

export const selectResultTone = (result: 'passing' | 'failing' | 'unknown'): 'success' | 'danger' | 'muted' =>
  result === 'passing' ? 'success' : result === 'failing' ? 'danger' : 'muted';

export const selectOutputPreview = (text: string, limit: number): { shown: string; collapsed: boolean } => {
  const lines = text.split('\n');
  return lines.length > limit
    ? { shown: lines.slice(0, limit).join('\n'), collapsed: true }
    : { shown: text, collapsed: false };
};

export const selectIsCurrentCommit = (head: string, commit: string): boolean =>
  head !== '' && commit !== '' && (head.startsWith(commit) || commit.startsWith(head));

export const selectFiles = (fields: Record<string, unknown> | undefined): string[] => {
  const files = fields?.files;
  return Array.isArray(files) ? files.filter((file): file is string => typeof file === 'string') : [];
};
