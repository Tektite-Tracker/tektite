import type { ComponentProps, ReactNode } from 'react';
import ReactMarkdown, { defaultUrlTransform } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import styles from './Markdown.module.scss';

type Props = {
  children: string;
  plugins?: ComponentProps<typeof ReactMarkdown>['remarkPlugins'];
  allowUrl?: (url: string) => boolean;
  renderLink?: (href: string | undefined, label: ReactNode) => ReactNode | null;
};

export function Markdown({ children, plugins, allowUrl = () => false, renderLink = () => null }: Props) {
  const urlTransform = (url: string) => (allowUrl(url) ? url : defaultUrlTransform(url));

  return (
    <div className={styles.markdown}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm, ...(plugins ?? [])]}
        urlTransform={urlTransform}
        components={{
          a: ({ href, children: label }) =>
            renderLink(href, label) ?? (
              <a href={href} target="_blank" rel="noopener noreferrer">
                {label}
              </a>
            ),
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
