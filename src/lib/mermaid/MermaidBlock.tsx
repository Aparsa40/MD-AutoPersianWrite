import React, { useEffect, useRef, useState } from 'react';
import { useThemeStore } from '../../store/useThemeStore';

interface MermaidBlockProps {
  chart: string;
  sourceLine?: number;
}

const createMermaidId = (): string => {
  const random = Math.random().toString(36).slice(2, 10);
  return `mermaid-${Date.now()}-${random}`;
};

export const MermaidBlock: React.FC<MermaidBlockProps> = ({ chart, sourceLine }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isFallbackCode, setIsFallbackCode] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const theme = useThemeStore((state) => state.theme);

  useEffect(() => {
    let cancelled = false;
    const container = containerRef.current;

    const renderDiagram = async (): Promise<void> => {
      const trimmed = chart.trim();
      if (!trimmed) {
        if (!cancelled) {
          setIsFallbackCode(false);
          setIsLoading(false);
        }
        return;
      }

      try {
        setIsFallbackCode(false);
        setIsLoading(true);
        container?.replaceChildren();

        const { default: mermaid } = await import('mermaid');
        if (cancelled) return;

        mermaid.initialize({
          startOnLoad: false,
          theme: theme === 'dark' ? 'dark' : 'default',
          securityLevel: 'strict',
          fontFamily: 'Vazirmatn, sans-serif',
        });

        if (cancelled) return;

        // اعتبارسنجی سینتکس پیش از رندر تا از ایجاد SVG خطای بمب جلوگیری شود
        await mermaid.parse(trimmed);
        if (cancelled) return;

        const { svg, bindFunctions } = await mermaid.render(createMermaidId(), trimmed);
        if (cancelled) return;

        if (container) {
          container.innerHTML = svg;

          if (bindFunctions) {
            try {
              bindFunctions(container);
            } catch (bindError) {
              console.warn('Mermaid bindFunctions warning:', bindError);
            }
          }
        }

        setIsLoading(false);
      } catch {
        if (!cancelled) {
          container?.replaceChildren();
          setIsFallbackCode(true);
          setIsLoading(false);
        }
      }
    };

    void renderDiagram();

    return () => {
      cancelled = true;
      container?.replaceChildren();
    };
  }, [chart, theme]);

  return (
    <div
      data-source-line={sourceLine}
      className="my-4 overflow-hidden rounded-lg border border-border/50 bg-surface/30"
      dir="ltr"
    >
      {isFallbackCode ? (
        <div>
          <div
            className="flex items-center justify-between border-b border-border/50 bg-surface/60 px-3 py-1.5 text-xs text-text-muted"
            dir="rtl"
          >
            <span>نمودار متنی / غیرمرمید (نمایش به‌صورت کد خام)</span>
            <span className="font-mono text-[11px] opacity-75">mermaid</span>
          </div>
          <pre className="m-0 overflow-x-auto p-4 font-mono text-sm leading-relaxed text-text">
            <code>{chart}</code>
          </pre>
        </div>
      ) : (
        <>
          {isLoading && chart.trim() && (
            <div className="flex h-32 items-center justify-center" aria-live="polite">
              <div className="animate-pulse text-text-muted">نمودار در حال بارگذاری...</div>
            </div>
          )}
          <div
            ref={containerRef}
            className="flex justify-center overflow-x-auto p-4"
            aria-label="نمودار Mermaid"
            role="img"
          />
        </>
      )}
    </div>
  );
};
