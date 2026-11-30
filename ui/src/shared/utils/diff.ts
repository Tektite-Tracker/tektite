export type DiffLine = { text: string; mark: string; added: boolean; removed: boolean; header: boolean };

const diffMetaPrefixes = ['+++', '---', 'diff ', 'index '];

const diffLine = (
  text: string,
  mark: string,
  flags: Partial<Pick<DiffLine, 'added' | 'removed' | 'header'>> = {},
): DiffLine => ({
  text,
  mark,
  added: false,
  removed: false,
  header: false,
  ...flags,
});

export const parseUnifiedDiff = (diff: string): DiffLine[] => {
  const lines = diff === '' ? [] : diff.replace(/\n$/, '').split('\n');
  let inHunk = false;
  return lines.map((line): DiffLine => {
    const hunk = line.startsWith('@@');
    inHunk = inHunk || hunk;
    return hunk || (!inHunk && diffMetaPrefixes.some((prefix) => line.startsWith(prefix)))
      ? diffLine(line, '', { header: true })
      : line.startsWith('+')
        ? diffLine(line.slice(1), '+', { added: true })
        : line.startsWith('-')
          ? diffLine(line.slice(1), '-', { removed: true })
          : diffLine(line.startsWith(' ') ? line.slice(1) : line, ' ');
  });
};
