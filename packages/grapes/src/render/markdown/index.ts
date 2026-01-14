import type { Element, NormalizedContent } from "../../types.js";
import type { FormatDelegate } from "../index.js";

interface Context {
  listDepth: number;
  formatDelegate?: FormatDelegate;
}

/**
 * Renders a Grape document to a Markdown string.
 *
 * @param doc - The Grape document to render
 * @returns Markdown string representation
 *
 * @example
 * ```ts
 * const doc = grape(
 *   h(1, "Hello World"),
 *   p("Welcome to ", strong("Grapes"), "!")
 * );
 *
 * const markdown = renderMarkdown(doc);
 * // # Hello World
 * //
 * // Welcome to **Grapes**!
 * ```
 */
export function renderMarkdown(doc: Element, formatDelegate?: FormatDelegate): string {
  return serializeElement(doc, { listDepth: 0, formatDelegate }).trimEnd() + "\n";
}

function serializeChildren(children: NormalizedContent[], ctx: Context): string {
  const parts: string[] = [];
  for (let i = 0; i < children.length; i++) {
    const child = children[i];
    parts.push(serializeContent(child, ctx));
    if (isBlockContent(child) && i < children.length - 1 && isBlockContent(children[i + 1])) {
      parts.push("\n");
    }
  }
  return parts.join("");
}

function serializeContent(content: NormalizedContent, ctx: Context): string {
  if (typeof content === "string" || typeof content === "number") {
    return escapeText(String(content));
  }

  return serializeElement(content, ctx);
}

function serializeElement(element: Element, ctx: Context): string {
  if (element.format && element.format !== "markdown") {
    if (!ctx.formatDelegate) {
      throw new Error(`Cannot render format "${element.format}" without a format delegate`);
    }
    return ctx.formatDelegate(element, element.format);
  }

  switch (element.type) {
    case "grape":
    case "fragment":
      return serializeChildren(element.children, ctx);

    case "h":
      return "#".repeat(element.props.level) + " " + serializeInlineChildren(element.children, ctx) + "\n";

    case "p":
      return serializeInlineChildren(element.children, ctx) + "\n";

    case "em":
      return "*" + serializeInlineChildren(element.children, ctx) + "*";

    case "strong":
      return "**" + serializeInlineChildren(element.children, ctx) + "**";

    case "code":
      return "`" + element.children.map(String).join("") + "`";

    case "codeBlock": {
      const lang = element.props.language || "";
      const code = element.children.map(String).join("");
      return "```" + lang + "\n" + code + "\n```\n";
    }

    case "link":
      return "[" + serializeInlineChildren(element.children, ctx) + "](" + element.props.href + ")";

    case "image":
      return "![" + (element.props.alt || "") + "](" + element.props.src + ")";

    case "br":
      return "  \n";

    case "hr":
      return "---\n";

    case "blockquote":
      return serializeBlockquote(element, ctx);

    case "ul":
    case "ol":
      return serializeList(element, ctx);

    case "li":
      return serializeListItem(element, ctx);

    case "table":
      return serializeTable(element, ctx);

    default: {
      const _exhaustive: never = element;
      throw new Error(`Unknown element type: ${(element as Element).type}`);
    }
  }
}

function isBlockContent(content: NormalizedContent): boolean {
  if (typeof content === "string" || typeof content === "number") {
    return false;
  }
  return !["em", "strong", "code", "link", "image", "br"].includes(content.type);
}

function serializeInlineChildren(children: NormalizedContent[], ctx: Context): string {
  return children.map((c) => serializeContent(c, ctx)).join("");
}

function escapeText(text: string): string {
  return text
    .replace(/\\/g, "\\\\")
    .replace(/\*/g, "\\*")
    .replace(/_/g, "\\_")
    .replace(/`/g, "\\`")
    .replace(/\[/g, "\\[")
    .replace(/\]/g, "\\]")
    .replace(/</g, "\\<")
    .replace(/>/g, "\\>");
}

function serializeBlockquote(element: Element, ctx: Context): string {
  const inner = serializeChildren(element.children, ctx);
  return inner
    .split("\n")
    .map((line, i, arr) => (i === arr.length - 1 && line === "" ? "" : "> " + line))
    .join("\n");
}

function serializeList(element: Element, ctx: Context): string {
  const ordered = element.type === "ol";
  const newCtx = { ...ctx, listDepth: ctx.listDepth + 1 };
  
  return element.children
    .filter((child): child is Element => typeof child === "object" && "type" in child && child.type === "li")
    .map((item, i) => {
      const marker = ordered ? `${i + 1}. ` : "- ";
      const content = serializeListItemContent(item, newCtx);
      return marker + content;
    })
    .join("");
}

function serializeListItemContent(element: Element, ctx: Context): string {
  const parts: string[] = [];
  for (const child of element.children) {
    parts.push(serializeContent(child, ctx));
  }
  let content = parts.join("");
  if (!content.endsWith("\n")) {
    content += "\n";
  }
  const lines = content.split("\n");
  const indented = lines
    .map((line, i) => (i === 0 ? line : (line ? "  " + line : line)))
    .join("\n");
  return indented;
}

function serializeListItem(element: Element, ctx: Context): string {
  return serializeListItemContent(element, ctx);
}

function serializeTable(element: Element, ctx: Context): string {
  const { headers, rows } = element.props as {
    headers: NormalizedContent[];
    rows: NormalizedContent[][];
  };

  if (headers.length === 0) return "";

  const headerCells = headers.map((h) => serializeInlineChildren([h], ctx));
  const widths = headerCells.map((c) => Math.max(c.length, 3));

  const dataCells = rows.map((row) =>
    row.map((cell) => serializeInlineChildren([cell], ctx))
  );

  dataCells.forEach((row) => {
    row.forEach((content, i) => {
      if (i < widths.length) {
        widths[i] = Math.max(widths[i], content.length);
      }
    });
  });

  const formatRow = (cells: string[]): string => {
    const formatted = cells.map((content, i) => {
      return content.padEnd(widths[i] || content.length);
    });
    return "| " + formatted.join(" | ") + " |";
  };

  const separator = "| " + widths.map((w) => "-".repeat(w)).join(" | ") + " |";

  const lines = [formatRow(headerCells), separator];
  for (const row of dataCells) {
    lines.push(formatRow(row));
  }

  return lines.join("\n") + "\n";
}
