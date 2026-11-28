import React, { useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import type { ComponentPropsWithoutRef } from 'react';
import type { PluggableList } from 'unified';
import rehypePrism from 'rehype-prism-plus';
import { useEditorStore } from '../../store/useEditorStore';
import { useThemeStore } from '../../store/useThemeStore';
import { useDebounce } from '../../hooks/useDebounce';
import { slugifyHeading, extractMarkdownHeadings } from '../../lib/markdown/toc';
import { MermaidBlock } from '../../lib/mermaid/MermaidBlock';
import { isMermaidDiagram } from '../../lib/mermaid/mermaid';
import { rehypeProtectMermaid } from '../../lib/markdown/rehypeMermaid';
import { PluginManager } from '../../plugins/PluginManager';
import { remarkCallouts } from '../../plugins/markdown/callouts/remarkCallouts';
import { rehypeHtml } from '../../plugins/markdown/html/rehypeHtml';
import { DocumentCloseButton } from '../document/DocumentCloseButton';
import { resolveWorkspaceImage } from '../../services/image/imageResolver';
import { resolveWorkspaceVideo } from '../../services/video/videoResolver';

import 'katex/dist/katex.min.css';

interface PreviewPaneProps {
  previewRef?: React.RefObject<HTMLDivElement>;
}

type MarkdownNode = {
  position?: { start?: { line?: number } };
  properties?: Record<string, unknown>;
};

type HeadingTag = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';

const getSourceLine = (node?: MarkdownNode): number | undefined => {
  const line = node?.position?.start?.line;
  return typeof line === 'number' && line > 0 ? line : undefined;
};

const isSafeTextColor = (value: unknown): value is string =>
  typeof value === 'string' && /^#[0-9a-fA-F]{6}$/.test(value);

/**
 * Single heading renderer for h1..h6. Keeps identical markup and classes to
 * the previous six duplicated blocks while removing the duplication itself.
 */
const createHeadingRenderer =
  (getHeadingId: (text: string) => string, Tag: HeadingTag, className: string) =>
  ({ children, node }: { children?: React.ReactNode; node?: MarkdownNode }) => {
    const text = React.Children.toArray(children).join('');
    return (
      <Tag
        id={getHeadingId(text)}
        data-preview-heading="true"
        data-source-line={getSourceLine(node)}
        dir="auto"
        className={className}
      >
        {children}
      </Tag>
    );
  };

const MarkdownVideo: React.FC<{
  src?: string;
  node?: MarkdownNode;
}> = ({ src, node }) => {
  const [videoSrc, setVideoSrc] = React.useState<string | null>(null);

  React.useEffect(() => {
    let cancelled = false;

    const resolveVideo = async () => {
      if (!src) {
        return;
      }

      const resolved = await resolveWorkspaceVideo(src);

      if (!cancelled) {
        setVideoSrc(resolved);
      }
    };

    void resolveVideo();

    return () => {
      cancelled = true;
    };
  }, [src]);

  if (!videoSrc) {
    return (
      <div
        className="my-4 flex min-h-24 items-center justify-center rounded-lg bg-bg-secondary text-sm text-muted-foreground"
        data-source-line={node?.position?.start?.line}
      >
        در حال بارگذاری ویدئو...
      </div>
    );
  }

  return (
    <video
      controls
      preload="metadata"
      src={videoSrc}
      className="my-4 h-auto w-full max-w-full rounded-lg shadow"
      data-source-line={node?.position?.start?.line}
    >
      مرورگر شما از پخش این ویدئو پشتیبانی نمی‌کند.
    </video>
  );
};

const MarkdownImage = ({ src, alt, node }: { src?: string; alt?: string; node?: MarkdownNode }) => {
  const [imageSrc, setImageSrc] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!src) return;

    // Guard against setState after unmount or a rapid src change, mirroring
    // the cancellation pattern used by MarkdownVideo.
    let cancelled = false;

    resolveWorkspaceImage(src).then((resolved) => {
      if (!cancelled) setImageSrc(resolved);
    });

    return () => {
      cancelled = true;
    };
  }, [src]);

  const sourceLine = getSourceLine(node);

  if (!imageSrc) {
    return <div data-source-line={sourceLine} className="min-h-[120px]" />;
  }

  return (
    <img
      src={imageSrc}
      alt={alt ?? ''}
      data-source-line={sourceLine}
      className="max-w-full rounded-lg shadow"
    />
  );
};

type TextColorSpanProps = ComponentPropsWithoutRef<'span'> & { 'data-text-color'?: string };

export const PreviewPane: React.FC<PreviewPaneProps> = ({ previewRef }) => {
  const markdown = useEditorStore((state) => state.markdown);
  const debouncedMarkdown = useDebounce(markdown, 150);
  const { fontSize, fontFamily } = useThemeStore();
  const customRemarkPlugins = PluginManager.getRemarkPlugins();
  const customRehypePlugins = PluginManager.getRehypePlugins();
  const remarkPlugins = useMemo(
    () => [remarkGfm, remarkMath, remarkCallouts, ...customRemarkPlugins],
    [customRemarkPlugins],
  );
  const rehypePlugins = useMemo(
    () => [
      rehypeHtml,
      rehypeKatex,
      rehypeProtectMermaid,
      [rehypePrism, { ignoreMissing: true }],
      ...customRehypePlugins,
    ],
    [customRehypePlugins],
  );

  // Slug assignment is a pure function of the debounced markdown, computed
  // with useMemo. No store or ref is mutated during render, so React
  // StrictMode double-rendering and fast typing cannot desynchronize IDs.
  const headingSlugMap = useMemo(() => {
    const map = new Map<string, string>();
    extractMarkdownHeadings(debouncedMarkdown).forEach((heading) => {
      map.set(heading.text, heading.slug);
    });
    return map;
  }, [debouncedMarkdown]);

  const getHeadingId = (text: string): string => {
    const mapped = headingSlugMap.get(text);
    if (mapped) return mapped;
    return slugifyHeading(text) || ('section-' + (headingSlugMap.size + 1));
  };

  return (
    <div className="relative h-full w-full overflow-hidden">
      <DocumentCloseButton />
      <div
        ref={previewRef}
        className="h-full w-full overflow-y-auto bg-bg p-6 custom-scrollbar prose dark:prose-invert max-w-none preview-markdown"
        style={{ fontSize: fontSize + 'px', fontFamily }}
      >
        <ReactMarkdown
          remarkPlugins={remarkPlugins as PluggableList}
          rehypePlugins={rehypePlugins as PluggableList}
          components={{
            a({ children, href, ...props }) {
              const external = Boolean(href && /^(?:https?:)?\/\//i.test(href));
              return (
                <a
                  href={href}
                  {...props}
                  target={external ? '_blank' : undefined}
                  rel={external ? 'noopener noreferrer' : undefined}
                  className="text-primary underline underline-offset-2 hover:opacity-80"
                >
                  {children}
                </a>
              );
            },
            img: ({ src, alt, node }) => <MarkdownImage src={src} alt={alt} node={node} />,

            video: ({ src, node }) => <MarkdownVideo src={src} node={node} />,
            span({ children, node, ...props }: TextColorSpanProps & { node?: MarkdownNode }) {
              const color = props['data-text-color'];
              if (isSafeTextColor(color)) {
                return (
                  <span
                    {...props}
                    data-text-color={color}
                    style={{ color }}
                    data-source-line={getSourceLine(node)}
                  >
                    {children}
                  </span>
                );
              }
              return <span {...props}>{children}</span>;
            },
            p({ children, node }) {
              return (
                <p
                  dir="auto"
                  data-source-line={getSourceLine(node as MarkdownNode)}
                  className="my-2 leading-relaxed"
                  style={{ unicodeBidi: 'plaintext' }}
                >
                  {children}
                </p>
              );
            },
            h1: createHeadingRenderer(getHeadingId, 'h1', 'my-5 text-3xl font-extrabold tracking-tight'),
            h2: createHeadingRenderer(getHeadingId, 'h2', 'my-4 text-2xl font-bold tracking-tight'),
            h3: createHeadingRenderer(getHeadingId, 'h3', 'my-3 text-xl font-bold'),
            h4: createHeadingRenderer(getHeadingId, 'h4', 'my-3 text-lg font-semibold'),
            h5: createHeadingRenderer(getHeadingId, 'h5', 'my-2 text-base font-semibold'),
            h6: createHeadingRenderer(getHeadingId, 'h6', 'my-2 text-sm font-semibold uppercase tracking-wide'),
            hr({ node }) {
              return (
                <hr
                  data-source-line={getSourceLine(node as MarkdownNode)}
                  className="my-6 border-0 border-t-2 border-border opacity-90"
                />
              );
            },
            ul({ children, className, node, ...props }) {
              const isTaskList = className?.split(/\s+/).includes('contains-task-list');
              return (
                <ul
                  dir="auto"
                  data-source-line={getSourceLine(node as MarkdownNode)}
                  className={isTaskList ? 'list-none my-2 space-y-1 ps-6 pe-0' : 'list-disc my-2 space-y-1 ps-6 pe-0'}
                  {...props}
                >
                  {children}
                </ul>
              );
            },
            ol({ children, node, ...props }) {
              return (
                <ol
                  dir="auto"
                  data-source-line={getSourceLine(node as MarkdownNode)}
                  className="my-2 list-decimal space-y-1 ps-6 pe-0"
                  {...props}
                >
                  {children}
                </ol>
              );
            },
            li({ children, className, node, ...props }) {
              const isTaskItem = className?.split(/\s+/).includes('task-list-item');
              return (
                <li
                  dir="auto"
                  data-source-line={getSourceLine(node as MarkdownNode)}
                  className={isTaskItem ? 'list-none my-1' : 'my-1'}
                  {...props}
                >
                  {children}
                </li>
              );
            },
            blockquote({ children, node }) {
              const calloutType = String(
                (node as MarkdownNode).properties?.['data-callout-type'] ?? '',
              );
              if (calloutType)
                return (
                  <blockquote
                    dir="auto"
                    data-source-line={getSourceLine(node as MarkdownNode)}
                    data-callout-type={calloutType}
                    className={'markdown-callout markdown-callout-' + calloutType}
                  >
                    {children}
                  </blockquote>
                );
              return (
                <blockquote
                  dir="auto"
                  data-source-line={getSourceLine(node as MarkdownNode)}
                  className="my-3 border-s-4 border-primary bg-surface/60 py-2 pe-4 italic shadow-sm"
                >
                  {children}
                </blockquote>
              );
            },
            table({ children, node }) {
              return (
                <div
                  data-source-line={getSourceLine(node as MarkdownNode)}
                  className="my-5 overflow-x-auto rounded-lg border border-border shadow-sm"
                >
                  <table className="w-full min-w-[520px] border-collapse">{children}</table>
                </div>
              );
            },
            thead({ children }) {
              return <thead className="bg-surface font-bold">{children}</thead>;
            },
            tbody({ children }) {
              return <tbody className="divide-y divide-border">{children}</tbody>;
            },
            tr({ children }) {
              return <tr className="border-b border-border last:border-b-0">{children}</tr>;
            },
            th({ children }) {
              return (
                <th dir="auto" className="border border-border px-4 py-2.5 text-start font-bold">
                  {children}
                </th>
              );
            },
            td({ children }) {
              return (
                <td dir="auto" className="border border-border px-4 py-2.5 align-top">
                  {children}
                </td>
              );
            },
            pre({ children, node }) {
              const childElements = React.Children.toArray(children);
              const containsMermaid = childElements.some(
                (child) => React.isValidElement(child) && child.type === MermaidBlock,
              );
              if (containsMermaid) return <>{children}</>;
              return (
                <pre
                  data-source-line={getSourceLine(node as MarkdownNode)}
                  className="dir-ltr my-4 overflow-x-auto rounded-lg border border-border bg-surface p-4 text-left font-mono text-sm shadow-md"
                  dir="ltr"
                >
                  {children}
                </pre>
              );
            },
            code({
              className,
              children,
              node,
              ...props
            }: ComponentPropsWithoutRef<'code'> & { node?: MarkdownNode }) {
              const match = /language-([\w-]+)/.exec(className || '');
              const language = match?.[1]?.toLowerCase();
              const rawSource = node?.properties?.['data-mermaid-source'];
              const chart =
                typeof rawSource === 'string'
                  ? rawSource.replace(/\n$/, '')
                  : String(children).replace(/\n$/, '');
              const sourceLine = getSourceLine(node);
              if (language === 'mermaid' || language === 'mermaid-raw' || isMermaidDiagram(chart)) {
                return (
                  <div data-source-line={sourceLine}>
                    <MermaidBlock chart={chart} sourceLine={sourceLine} />
                  </div>
                );
              }
              return (
                <code className={className} dir="ltr" {...props}>
                  {children}
                </code>
              );
            },
          }}
        >
          {debouncedMarkdown}
        </ReactMarkdown>
      </div>
    </div>
  );
};
