import { wikilinkScheme } from './parsers';

export const isWikilinkUrl = (url: string) => url.startsWith(wikilinkScheme);
