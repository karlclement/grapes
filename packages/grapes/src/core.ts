import { Content, Grape, GrapeOptions, NormalizedContent, Format } from "./types.js";
import { isElement } from "./utils.js";

/**
 * Normalizes an array of content by:
 * - Filtering out `null`, `undefined`, and `boolean` values
 * - Flattening nested arrays
 * - Unwrapping `fragment` elements
 *
 * @param children - Content items to normalize
 * @returns Flattened array of normalized content
 *
 * @internal
 */
export function normalizeChildren(...children: Content[]): NormalizedContent[] {
  const result: NormalizedContent[] = [];

  for (const child of children) {
    if (child === null || child === undefined || typeof child === "boolean") {
      continue;
    }

    if (Array.isArray(child)) {
      result.push(...normalizeChildren(...child));
    } else if (
      isElement(child) &&
      child.type === "fragment"
    ) {
      result.push(...normalizeChildren(...child.children));
    } else {
      result.push(child as NormalizedContent);
    }
  }

  return result;
}

/**
 * Type guard to check if the first argument is a GrapeOptions object.
 */
function isGrapeOptions(arg: unknown): arg is GrapeOptions {
  return (
    typeof arg === "object" &&
    arg !== null &&
    !Array.isArray(arg) &&
    !isElement(arg) &&
    ("id" in arg || "format" in arg || Object.keys(arg).length === 0)
  );
}

/**
 * Creates a new Grapes document from the provided content.
 * This is the main entry point for building documents.
 *
 * @param optionsOrContent - Optional GrapeOptions or first content item
 * @param children - Content to include in the document
 * @returns A new Grape document
 *
 * @example
 * ```ts
 * // Basic usage
 * const doc = grape(
 *   h(1, "Hello World"),
 *   p("Welcome to ", strong("Grapes"), "!")
 * );
 *
 * // With id (replaces slot)
 * const section = grape({ id: "intro" },
 *   h(1, "Introduction"),
 *   p("Content here")
 * );
 *
 * // With format
 * const xmlSection = grape({ id: "config", format: "xml" },
 *   p("This will render as XML")
 * );
 * ```
 */
export function grape(options: GrapeOptions, ...children: Content[]): Grape;
export function grape(...children: Content[]): Grape;
export function grape(
  optionsOrContent?: GrapeOptions | Content,
  ...rest: Content[]
): Grape {
  let id: string | undefined;
  let format: Format | undefined;
  let children: Content[];

  if (optionsOrContent !== undefined && isGrapeOptions(optionsOrContent)) {
    id = optionsOrContent.id;
    format = optionsOrContent.format;
    children = rest;
  } else {
    children = optionsOrContent !== undefined ? [optionsOrContent, ...rest] : rest;
  }

  const element: Grape = {
    type: "grape",
    props: {},
    children: normalizeChildren(...children),
  };

  if (id !== undefined) {
    element.id = id;
  }

  if (format !== undefined) {
    element.format = format;
  }

  return element;
}
