import type { Element, NormalizedContent } from "../../types.js";
import type { FormatDelegate } from "../index.js";

interface Context {
  level: number;
  formatDelegate?: FormatDelegate;
}

/**
 * Renders a Grape document to an HTML string.
 *
 * @param doc - The Grape document to render
 * @returns HTML string representation
 *
 * @example
 * ```ts
 * const doc = grape({ id: "config" },
 *   p("Some content")
 * );
 *
 * const html = renderHtml(doc);
 * // <div id="config">
 * //   <p>Some content</p>
 * // </div>
 * ```
 */
export function renderHtml(doc: Element, formatDelegate?: FormatDelegate): string {
  return serializeElement(doc, { level: 0, formatDelegate }).trimEnd() + "\n";
}

function indent(level: number): string {
  return "  ".repeat(level);
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function serializeContent(content: NormalizedContent, ctx: Context): string {
  if (typeof content === "string" || typeof content === "number") {
    return escapeHtml(String(content));
  }
  return serializeElement(content, ctx);
}

function serializeChildren(children: NormalizedContent[], ctx: Context): string {
  if (children.length === 0) return "";
  
  const hasBlockChildren = children.some(
    (c) => typeof c === "object" && "type" in c && isBlockElement(c.type)
  );

  if (hasBlockChildren) {
    return children
      .map((child) => {
        if (typeof child === "string" || typeof child === "number") {
          return indent(ctx.level) + escapeHtml(String(child));
        }
        return serializeElement(child, ctx);
      })
      .join("\n");
  }

  return children.map((c) => serializeContent(c, ctx)).join("");
}

function isBlockElement(type: string): boolean {
  return ["grape", "fragment", "h", "p", "ul", "ol", "li", "codeBlock", "blockquote", "hr", "table"].includes(type);
}

function serializeElement(element: Element, ctx: Context): string {
  if (element.format && element.format !== "html") {
    if (!ctx.formatDelegate) {
      throw new Error(`Cannot render format "${element.format}" without a format delegate`);
    }
    return ctx.formatDelegate(element, element.format);
  }

  const { level } = ctx;
  const nextCtx = { ...ctx, level: level + 1 };

  switch (element.type) {
    case "grape": {
      const idAttr = element.id ? ` id="${escapeHtml(element.id)}"` : "";
      
      if (element.children.length === 0) {
        return `${indent(level)}<div${idAttr}></div>`;
      }
      const inner = serializeChildren(element.children, nextCtx);
      const hasBlock = element.children.some(
        (c) => typeof c === "object" && "type" in c && isBlockElement(c.type)
      );
      if (hasBlock) {
        return `${indent(level)}<div${idAttr}>\n${inner}\n${indent(level)}</div>`;
      }
      return `${indent(level)}<div${idAttr}>${inner}</div>`;
    }

    case "fragment":
      return serializeChildren(element.children, ctx);

    case "h": {
      const inner = serializeChildren(element.children, ctx);
      const headingLevel = element.props.level;
      return `${indent(level)}<h${headingLevel}>${inner}</h${headingLevel}>`;
    }

    case "p": {
      const inner = serializeChildren(element.children, ctx);
      return `${indent(level)}<p>${inner}</p>`;
    }

    case "ul":
    case "ol": {
      const tag = element.type;
      const items = element.children
        .map((c) => serializeContent(c, nextCtx))
        .join("\n");
      return `${indent(level)}<${tag}>\n${items}\n${indent(level)}</${tag}>`;
    }

    case "li": {
      const inner = serializeChildren(element.children, ctx);
      return `${indent(level)}<li>${inner}</li>`;
    }

    case "codeBlock": {
      const lang = element.props.language;
      const code = element.children.map(String).join("");
      const classAttr = lang ? ` class="language-${escapeHtml(lang)}"` : "";
      return `${indent(level)}<pre><code${classAttr}>${escapeHtml(code)}</code></pre>`;
    }

    case "blockquote": {
      const inner = serializeChildren(element.children, nextCtx);
      return `${indent(level)}<blockquote>\n${inner}\n${indent(level)}</blockquote>`;
    }

    case "hr":
      return `${indent(level)}<hr>`;

    case "table": {
      const { headers, rows } = element.props as {
        headers: NormalizedContent[];
        rows: NormalizedContent[][];
      };
      const tableCtx = { ...ctx, level: 0 };
      const headerCells = headers.map((h) => `<th>${serializeContent(h, tableCtx)}</th>`).join("");
      const rowsHtml = rows
        .map((row) => {
          const cells = row.map((c) => `<td>${serializeContent(c, tableCtx)}</td>`).join("");
          return `${indent(level + 1)}<tr>${cells}</tr>`;
        })
        .join("\n");
      return `${indent(level)}<table>\n${indent(level + 1)}<thead><tr>${headerCells}</tr></thead>\n${indent(level + 1)}<tbody>\n${rowsHtml}\n${indent(level + 1)}</tbody>\n${indent(level)}</table>`;
    }

    case "em":
      return `<em>${serializeChildren(element.children, ctx)}</em>`;

    case "strong":
      return `<strong>${serializeChildren(element.children, ctx)}</strong>`;

    case "code":
      return `<code>${escapeHtml(element.children.map(String).join(""))}</code>`;

    case "link":
      return `<a href="${escapeHtml(element.props.href)}">${serializeChildren(element.children, ctx)}</a>`;

    case "image":
      return `<img src="${escapeHtml(element.props.src)}" alt="${escapeHtml(element.props.alt)}">`;

    case "br":
      return "<br>";

    default: {
      const _exhaustive: never = element;
      throw new Error(`Unknown element type: ${(element as Element).type}`);
    }
  }
}
