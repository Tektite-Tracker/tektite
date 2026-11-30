import { compareByScoreDesc } from './comparators';
import { selectMatchScore } from './selectors';

type Searchable = { label: string; keywords?: readonly string[] };

export const filterByQuery = <T extends Searchable>(items: readonly T[], query: string, limit = Infinity): T[] =>
  items
    .map((item, index) => ({ item, index, score: selectMatchScore(query, item.label, item.keywords) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => compareByScoreDesc(a, b) || a.index - b.index)
    .slice(0, limit)
    .map((entry) => entry.item);
