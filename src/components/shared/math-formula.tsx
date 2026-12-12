import katex from "katex";
import { cn } from "@/lib/utils";

interface MathFormulaProps {
  /** LaTeX expression to render via KaTeX. */
  tex: string;
  /** Render as centered display equation with horizontal scroll safety on mobile. */
  display?: boolean;
  className?: string;
}

/**
 * Crisp KaTeX equation renderer. Works in both Server and Client Components
 * without hydration mismatch (`katex.renderToString` is deterministic).
 */
export function MathFormula({ tex, display = false, className }: MathFormulaProps) {
  const html = katex.renderToString(tex, {
    displayMode: display,
    throwOnError: false,
    strict: false,
    trust: false,
  });

  if (display) {
    return (
      <div
        className={cn("katex-display-wrap py-1 text-current", className)}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  return (
    <span
      className={cn("inline-block align-baseline text-current", className)}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
