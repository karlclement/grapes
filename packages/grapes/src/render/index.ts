import type { Element, Format } from "../types.js";
import { renderMarkdown } from "./markdown/index.js";
import { renderXml } from "./xml/index.js";
import { renderHtml } from "./html/index.js";

export type FormatDelegate = (element: Element, format: Format) => string;

/**
 * Renders a Grape document to a string using the specified format.
 * If no format is specified, defaults to "markdown".
 *
 * When nested grape elements have different formats, the render function
 * will delegate to the appropriate serializer for each subtree.
 *
 * @param doc - The Grape document to render
 * @param format - Optional output format (defaults to document's format or "markdown")
 * @returns String representation in the specified format
 *
 * @example
 * ```ts
 * const doc = grape(
 *   h(1, "Hello World"),
 *   grape({ id: "config", format: "xml" },
 *     p("This renders as XML")
 *   )
 * );
 *
 * const output = render(doc); // Uses markdown for root, xml for nested
 * ```
 */
export function render(doc: Element, format?: Format): string {
  const effectiveFormat = format ?? (doc.format as Format | undefined) ?? "markdown";

  const formatDelegate: FormatDelegate = (element, fmt) => render(element, fmt);

  switch (effectiveFormat) {
    case "markdown":
      return renderMarkdown(doc, formatDelegate);
    case "xml":
      return renderXml(doc, formatDelegate);
    case "html":
      return renderHtml(doc, formatDelegate);
    default: {
      const _exhaustive: never = effectiveFormat;
      throw new Error(`Unknown format: ${effectiveFormat}`);
    }
  }
}
