const normalize = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '');

const scoreToken = (token: string, text: string) => {
  const value = normalize(text);
  return value === token
    ? 100
    : value.startsWith(token)
      ? 80
      : value.split(/[\s\-_/]+/).some((word) => word.startsWith(token))
        ? 60
        : value.includes(token)
          ? 40
          : 0;
};

export const selectMatchScore = (query: string, label: string, keywords: readonly string[] = []) => {
  const tokens = normalize(query).split(/\s+/).filter(Boolean);
  const scores = tokens.map((token) =>
    Math.max(scoreToken(token, label), ...keywords.map((keyword) => scoreToken(token, keyword) - 10)),
  );
  return tokens.length === 0
    ? 1
    : scores.some((score) => score <= 0)
      ? 0
      : scores.reduce((total, score) => total + score, 0);
};

type Section = { id: string; tabs: ReadonlyArray<{ to: string }> };

const isUnder = (pathname: string, to: string) => pathname === to || pathname.startsWith(`${to}/`);

export const selectActiveSection = <S extends Section>(pathname: string, sections: readonly S[]): S | undefined =>
  sections.find((section) => section.tabs.some((tab) => isUnder(pathname, tab.to)));
