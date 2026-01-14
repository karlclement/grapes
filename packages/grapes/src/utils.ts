import type { Element } from "./types.js";

/**
 * Type guard to check if a value is a Grapes Element.
 *
 * @param value - The value to check
 * @returns `true` if the value is an Element, `false` otherwise
 *
 * @example
 * ```ts
 * const item = p("Hello");
 * if (isElement(item)) {
 *   console.log(item.type); // "p"
 * }
 * ```
 */
export function isElement(value: unknown): value is Element {
  return !!value && typeof value === "object" && "type" in value;
}
