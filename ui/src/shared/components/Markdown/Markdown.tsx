import type { ReactNode } from 'react';
import ReactMarkdown, { defaultUrlTransform } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { remarkWikilinks } from './remarkWikilinks';
import styles from './Markdown.module.scss';

type Props = {
  children: string;
  renderWikilink?: (target: string, label: ReactNode) => ReactNode;
};

const wikilinkScheme = 'wikilink:';

const urlTransform = (url: string) => (url.startsWith(wikilinkScheme) ? url : defaultUrlTransform(url));

export function Markdown({ children, renderWikilink }: Props) {
  return (
    <div className={styles.markdown}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkWikilinks]}
        urlTransform={urlTransform}
        components={{
          a: ({ href, children: label }) => {
            if (href?.startsWith(wikilinkScheme)) {
              const target = decodeURIComponent(href.slice(wikilinkScheme.length));
              return <>{renderWikilink ? renderWikilink(target, label) : label}</>;
            }
            return (
              <a href={href} target="_blank" rel="noopener noreferrer">
                {label}
              </a>
            );
          },
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
