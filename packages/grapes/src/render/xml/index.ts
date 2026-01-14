import type { Element, NormalizedContent } from "../../types.js";
import type { FormatDelegate } from "../index.js";

interface Context {
  level: number;
  formatDelegate?: FormatDelegate;
}

/**
 * Renders a Grape document to an XML string.
 *
 * Grapes with an `id` render using the `id` as the tag name.
 * Grapes without an `id` use `<grape>`. Ensure your `id` is a
 * valid XML tag name (starts with a letter, no spaces).
 *
 * @param doc - The Grape document to render
 * @returns XML string representation
 *
 * @example
 * ```ts
 * const doc = grape({ id: "config" },
 *   p("Some content")
 * );
 *
 * const xml = renderXml(doc);
 * // <config>
 * //   <p>Some content</p>
 * // </config>
 * ```
 */
export function renderXml(doc: Element, formatDelegate?: FormatDelegate): string {
  return serializeElement(doc, { level: 0, formatDelegate }).trimEnd() + "\n";
}

function indent(level: number): string {
  return "  ".repeat(level);
}

function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function serializeContent(content: NormalizedContent, ctx: Context): string {
  if (typeof content === "string" || typeof content === "number") {
    return escapeXml(String(content));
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
          return indent(ctx.level) + escapeXml(String(child));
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
  if (element.format && element.format !== "xml") {
    if (!ctx.formatDelegate) {
      throw new Error(`Cannot render format "${element.format}" without a format delegate`);
    }
    return ctx.formatDelegate(element, element.format);
  }

  const { level } = ctx;
  const tag = element.type;
  const attrs = buildAttributes(element);
  const attrStr = attrs.length > 0 ? " " + attrs.join(" ") : "";
  const nextCtx = { ...ctx, level: level + 1 };

  switch (element.type) {
    case "grape": {
      if (!element.id) {
        return serializeChildren(element.children, ctx);
      }
      const tagName = element.id;
      
      if (element.children.length === 0) {
        return `${indent(level)}<${tagName}/>`;
      }
      const inner = serializeChildren(element.children, nextCtx);
      const hasBlock = element.children.some(
        (c) => typeof c === "object" && "type" in c && isBlockElement(c.type)
      );
      if (hasBlock) {
        return `${indent(level)}<${tagName}>\n${inner}\n${indent(level)}</${tagName}>`;
      }
      return `${indent(level)}<${tagName}>${inner}</${tagName}>`;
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
      const langAttr = lang ? ` language="${escapeXml(lang)}"` : "";
      return `${indent(level)}<code${langAttr}>${escapeXml(code)}</code>`;
    }

    case "blockquote": {
      const inner = serializeChildren(element.children, nextCtx);
      return `${indent(level)}<blockquote>\n${inner}\n${indent(level)}</blockquote>`;
    }

    case "hr":
      return `${indent(level)}<hr/>`;

    case "table": {
      const { headers, rows } = element.props as {
        headers: NormalizedContent[];
        rows: NormalizedContent[][];
      };
      const tableCtx = { ...ctx, level: 0 };
      const headerCells = headers.map((h) => `<th>${serializeContent(h, tableCtx)}</th>`).join("");
      const rowsXml = rows
        .map((row) => {
          const cells = row.map((c) => `<td>${serializeContent(c, tableCtx)}</td>`).join("");
          return `${indent(level + 1)}<tr>${cells}</tr>`;
        })
        .join("\n");
      return `${indent(level)}<table>\n${indent(level + 1)}<thead><tr>${headerCells}</tr></thead>\n${indent(level + 1)}<tbody>\n${rowsXml}\n${indent(level + 1)}</tbody>\n${indent(level)}</table>`;
    }

    case "em":
      return `<em>${serializeChildren(element.children, ctx)}</em>`;

    case "strong":
      return `<strong>${serializeChildren(element.children, ctx)}</strong>`;

    case "code":
      return `<code>${escapeXml(element.children.map(String).join(""))}</code>`;

    case "link":
      return `<a href="${escapeXml(element.props.href)}">${serializeChildren(element.children, ctx)}</a>`;

    case "image":
      return `<img src="${escapeXml(element.props.src)}" alt="${escapeXml(element.props.alt)}"/>`;

    case "br":
      return "<br/>";

    default: {
      const _exhaustive: never = element;
      throw new Error(`Unknown element type: ${(element as Element).type}`);
    }
  }
}

function buildAttributes(element: Element): string[] {
  const attrs: string[] = [];
  if (element.id) {
    attrs.push(`id="${escapeXml(element.id)}"`);
  }
  return attrs;
}
