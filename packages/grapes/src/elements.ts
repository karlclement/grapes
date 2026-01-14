import {
  Content,
  ElementType,
  ElementPropsMap,
  ElementOfType,
  HeadingElement,
  ParagraphElement,
  UnorderedListElement,
  OrderedListElement,
  ListItemElement,
  CodeBlockElement,
  BlockquoteElement,
  HorizontalRuleElement,
  TableElement,
  FragmentElement,
  EmphasisElement,
  StrongElement,
  CodeElement,
  LinkElement,
  ImageElement,
  BreakElement,
} from "./types.js";
import { normalizeChildren } from "./core.js";

/**
 * Creates an element with the specified type, props, and children.
 *
 * @param type - The element type
 * @param props - Element properties
 * @param children - Child content
 * @returns A new Element
 *
 * @internal
 */
export function createElement<T extends ElementType>(
  type: T,
  props: ElementPropsMap[T],
  ...children: Content[]
): ElementOfType<T> {
  return {
    type,
    props,
    children: normalizeChildren(...children),
  } as ElementOfType<T>;
}

/**
 * Creates a heading element.
 *
 * @param level - Heading level (1-6)
 * @param children - Heading content
 * @returns A heading Element
 *
 * @example
 * ```ts
 * h(1, "Main Title")     // # Main Title
 * h(2, "Subtitle")       // ## Subtitle
 * h(3, "Section ", em("Header"))
 * ```
 */
export function h(
  level: 1 | 2 | 3 | 4 | 5 | 6,
  ...children: Content[]
): HeadingElement {
  return createElement("h", { level }, ...children);
}

/**
 * Creates a paragraph element.
 *
 * @param children - Paragraph content
 * @returns A paragraph Element
 *
 * @example
 * ```ts
 * p("Hello, world!")
 * p("Text with ", strong("bold"), " and ", em("italic"))
 * ```
 */
export function p(...children: Content[]): ParagraphElement {
  return createElement("p", {}, ...children);
}

/**
 * Creates an unordered (bulleted) list.
 *
 * @param children - List items (should be `li` elements)
 * @returns An unordered list Element
 *
 * @example
 * ```ts
 * ul(
 *   li("First item"),
 *   li("Second item"),
 *   li("Third item")
 * )
 * ```
 */
export function ul(...children: Content[]): UnorderedListElement {
  return createElement("ul", {}, ...children);
}

/**
 * Creates an ordered (numbered) list.
 *
 * @param children - List items (should be `li` elements)
 * @returns An ordered list Element
 *
 * @example
 * ```ts
 * ol(
 *   li("Step one"),
 *   li("Step two"),
 *   li("Step three")
 * )
 * ```
 */
export function ol(...children: Content[]): OrderedListElement {
  return createElement("ol", {}, ...children);
}

/**
 * Creates a list item.
 *
 * @param children - List item content
 * @returns A list item Element
 *
 * @example
 * ```ts
 * li("Simple item")
 * li("Item with ", link("https://example.com", "a link"))
 * ```
 */
export function li(...children: Content[]): ListItemElement {
  return createElement("li", {}, ...children);
}

/**
 * Creates a fenced code block.
 *
 * @param language - Language identifier for syntax highlighting (e.g., "typescript", "python")
 * @param code - The code content
 * @returns A code block Element
 *
 * @example
 * ```ts
 * codeBlock("typescript", "const x: number = 42;")
 * codeBlock("json", '{ "key": "value" }')
 * ```
 */
export function codeBlock(language: string, code: string): CodeBlockElement {
  return createElement("codeBlock", { language }, code);
}

/**
 * Creates a blockquote element.
 *
 * @param children - Quoted content
 * @returns A blockquote Element
 *
 * @example
 * ```ts
 * blockquote(p("To be or not to be"))
 * blockquote(
 *   p("First paragraph"),
 *   p("Second paragraph")
 * )
 * ```
 */
export function blockquote(...children: Content[]): BlockquoteElement {
  return createElement("blockquote", {}, ...children);
}

/**
 * Creates a horizontal rule (thematic break).
 *
 * @returns A horizontal rule Element
 *
 * @example
 * ```ts
 * grape(
 *   p("Above the line"),
 *   hr(),
 *   p("Below the line")
 * )
 * ```
 */
export function hr(): HorizontalRuleElement {
  return createElement("hr", {});
}

/**
 * Creates a table element.
 *
 * @param headers - Array of header cell content
 * @param rows - Array of row arrays, where each row is an array of cell content
 * @returns A table Element
 *
 * @example
 * ```ts
 * table(
 *   ["Name", "Age", "City"],
 *   [
 *     ["Alice", "30", "NYC"],
 *     ["Bob", "25", "LA"]
 *   ]
 * )
 * ```
 */
export function table(headers: Content[], rows: Content[][]): TableElement {
  const normalizedHeaders = normalizeChildren(...headers);
  const normalizedRows = rows.map((row) => normalizeChildren(...row));
  return createElement("table", {
    headers: normalizedHeaders,
    rows: normalizedRows,
  });
}

/**
 * Creates a fragment that groups content without adding structure.
 * Fragments are flattened during normalization.
 *
 * @param children - Content to group
 * @returns A fragment Element
 *
 * @example
 * ```ts
 * const header = fragment(
 *   h(1, "Title"),
 *   p("Subtitle")
 * );
 *
 * grape(header, p("Body content"));
 * ```
 */
export function fragment(...children: Content[]): FragmentElement {
  return createElement("fragment", {}, ...children);
}

/**
 * Creates emphasized (italic) text.
 *
 * @param children - Content to emphasize
 * @returns An emphasis Element
 *
 * @example
 * ```ts
 * p("This is ", em("emphasized"), " text")
 * // This is *emphasized* text
 * ```
 */
export function em(...children: Content[]): EmphasisElement {
  return createElement("em", {}, ...children);
}

/**
 * Creates strong (bold) text.
 *
 * @param children - Content to make bold
 * @returns A strong Element
 *
 * @example
 * ```ts
 * p("This is ", strong("important"), " text")
 * // This is **important** text
 * ```
 */
export function strong(...children: Content[]): StrongElement {
  return createElement("strong", {}, ...children);
}

/**
 * Creates inline code.
 *
 * @param value - The code text
 * @returns An inline code Element
 *
 * @example
 * ```ts
 * p("Use the ", code("useState"), " hook")
 * // Use the `useState` hook
 * ```
 */
export function code(value: string): CodeElement {
  return createElement("code", {}, value);
}

/**
 * Creates a hyperlink.
 *
 * @param href - The URL
 * @param children - Link text content
 * @returns A link Element
 *
 * @example
 * ```ts
 * link("https://github.com", "GitHub")
 * link("https://example.com", "Visit ", strong("here"))
 * ```
 */
export function link(href: string, ...children: Content[]): LinkElement {
  return createElement("link", { href }, ...children);
}

/**
 * Creates an image element.
 *
 * @param src - Image URL
 * @param alt - Alternative text (optional)
 * @returns An image Element
 *
 * @example
 * ```ts
 * image("https://example.com/logo.png", "Company Logo")
 * image("/assets/diagram.svg")
 * ```
 */
export function image(src: string, alt?: string): ImageElement {
  return createElement("image", { src, alt: alt ?? "" });
}

/**
 * Creates a line break.
 *
 * @returns A break Element
 *
 * @example
 * ```ts
 * p("Line one", br(), "Line two")
 * ```
 */
export function br(): BreakElement {
  return createElement("br", {});
}
