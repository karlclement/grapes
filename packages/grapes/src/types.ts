/**
 * Output format types for rendering.
 */
export type Format = "markdown" | "xml" | "html";

/**
 * Element types
 * ------------------------------------------------------------
 * All supported element types in Grapes.
 *
 * - **Structural**: `grape`, `fragment`
 * - **Block**: `h`, `p`, `ul`, `ol`, `li`, `codeBlock`, `blockquote`, `hr`, `table`
 * - **Inline**: `em`, `strong`, `code`, `link`, `image`, `br`
 */
export type ElementType =
  | "grape"
  | "fragment"
  | "h"
  | "p"
  | "ul"
  | "ol"
  | "li"
  | "codeBlock"
  | "blockquote"
  | "hr"
  | "table"
  | "em"
  | "strong"
  | "code"
  | "link"
  | "image"
  | "br";

/**
 * Maps each element type to its specific props shape.
 */
export interface ElementPropsMap {
  grape: {};
  fragment: {};
  h: { level: 1 | 2 | 3 | 4 | 5 | 6 };
  p: {};
  ul: {};
  ol: {};
  li: {};
  codeBlock: { language: string };
  blockquote: {};
  hr: {};
  table: { headers: NormalizedContent[]; rows: NormalizedContent[][] };
  em: {};
  strong: {};
  code: {};
  link: { href: string };
  image: { src: string; alt: string };
  br: {};
}

/**
 * Base element structure shared by all element types.
 */
export interface BaseElement<T extends ElementType, P> {
  type: T;
  id?: string;
  format?: Format;
  props: P;
  children: NormalizedContent[];
}

/**
 * Helper type to get a fully typed element for a specific element type.
 */
export type ElementOfType<T extends ElementType> = BaseElement<T, ElementPropsMap[T]>;

/**
 * Discriminated union of all element types.
 */
export type Element =
  | ElementOfType<"grape">
  | ElementOfType<"fragment">
  | ElementOfType<"h">
  | ElementOfType<"p">
  | ElementOfType<"ul">
  | ElementOfType<"ol">
  | ElementOfType<"li">
  | ElementOfType<"codeBlock">
  | ElementOfType<"blockquote">
  | ElementOfType<"hr">
  | ElementOfType<"table">
  | ElementOfType<"em">
  | ElementOfType<"strong">
  | ElementOfType<"code">
  | ElementOfType<"link">
  | ElementOfType<"image">
  | ElementOfType<"br">;

/**
 * Structural elements.
 */
export type StructuralElement =
  | ElementOfType<"grape">
  | ElementOfType<"fragment">;

/**
 * Block-level elements.
 */
export type BlockElement =
  | ElementOfType<"h">
  | ElementOfType<"p">
  | ElementOfType<"ul">
  | ElementOfType<"ol">
  | ElementOfType<"li">
  | ElementOfType<"codeBlock">
  | ElementOfType<"blockquote">
  | ElementOfType<"hr">
  | ElementOfType<"table">;

/**
 * Inline elements.
 */
export type InlineElement =
  | ElementOfType<"em">
  | ElementOfType<"strong">
  | ElementOfType<"code">
  | ElementOfType<"link">
  | ElementOfType<"image">
  | ElementOfType<"br">;

/**
 * Named element type aliases for convenience.
 */
export type GrapeElement = ElementOfType<"grape">;
export type FragmentElement = ElementOfType<"fragment">;
export type HeadingElement = ElementOfType<"h">;
export type ParagraphElement = ElementOfType<"p">;
export type UnorderedListElement = ElementOfType<"ul">;
export type OrderedListElement = ElementOfType<"ol">;
export type ListItemElement = ElementOfType<"li">;
export type CodeBlockElement = ElementOfType<"codeBlock">;
export type BlockquoteElement = ElementOfType<"blockquote">;
export type HorizontalRuleElement = ElementOfType<"hr">;
export type TableElement = ElementOfType<"table">;
export type EmphasisElement = ElementOfType<"em">;
export type StrongElement = ElementOfType<"strong">;
export type CodeElement = ElementOfType<"code">;
export type LinkElement = ElementOfType<"link">;
export type ImageElement = ElementOfType<"image">;
export type BreakElement = ElementOfType<"br">;

/**
 * The root document type returned by `grape()`.
 */
export type Grape = ElementOfType<"grape">;

/**
 * Options for creating a grape element.
 */
export interface GrapeOptions {
  id?: string;
  format?: Format;
}

/**
 * Content types
 * ------------------------------------------------------------
 * Represents any valid content that can be passed to Grapes element functions.
 * This includes primitives, elements, arrays, and nested content.
 * Booleans, null, and undefined are filtered out during normalization.
 */
export type Content =
| string
| number
| boolean
| null
| undefined
| Element
| Content[]
| Grape;

/**
 * Content after normalization. Arrays are flattened, falsy values are removed,
 * and fragments are unwrapped.
 */
export type NormalizedContent = string | number | Element;
