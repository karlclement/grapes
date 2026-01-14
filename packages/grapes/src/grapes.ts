import { Content, Grape, Element, NormalizedContent, GrapeElement } from "./types.js";
import { isElement } from "./utils.js";
import { normalizeChildren } from "./core.js";

/**
 * Finds the path (array of indices) to a grape with the given ID.
 * @internal
 */
function findGrapePath(
  children: NormalizedContent[],
  id: string,
  path: number[] = []
): number[] | null {
  for (let i = 0; i < children.length; i++) {
    const child = children[i];
    if (isElement(child)) {
      if (child.type === "grape" && child.id === id) {
        return [...path, i];
      }
      const nested = findGrapePath(child.children, id, [...path, i]);
      if (nested) return nested;
    }
  }
  return null;
}

/**
 * Retrieves an element by following a path of indices.
 * @internal
 */
function getByPath(children: NormalizedContent[], path: number[]): Element {
  const [index, ...rest] = path;
  const element = children[index] as Element;
  if (rest.length === 0) {
    return element;
  }
  return getByPath(element.children, rest);
}

/**
 * Creates a new children array with modifications applied at the given path.
 * @internal
 */
function cloneWithModification(
  children: NormalizedContent[],
  path: number[],
  modify: (element: Element) => NormalizedContent[]
): NormalizedContent[] {
  const result = [...children];
  const [index, ...rest] = path;

  if (rest.length === 0) {
    const replacement = modify(result[index] as Element);
    result.splice(index, 1, ...replacement);
  } else {
    const element = result[index] as Element;
    result[index] = {
      ...element,
      children: cloneWithModification(element.children, rest, modify),
    };
  }

  return result;
}

/**
 * Collects all grape IDs and throws if duplicates are found.
 * @internal
 */
function collectAllIds(children: NormalizedContent[], ids: Set<string> = new Set()): Set<string> {
  for (const child of children) {
    if (isElement(child)) {
      if (child.type === "grape" && child.id) {
        const id = child.id;
        if (ids.has(id)) {
          throw new Error(`Duplicate grape id: ${id}`);
        }
        ids.add(id);
      }
      collectAllIds(child.children, ids);
    }
  }
  return ids;
}

/**
 * Applies a modification to a grape and returns a new document.
 * @internal
 */
function edit(
  doc: Grape,
  id: string,
  modify: (element: Element) => NormalizedContent[],
  { checkDuplicates = true }: { checkDuplicates?: boolean } = {}
): Grape {
  const path = findGrapePath(doc.children, id);
  if (!path) {
    throw new Error(`Grape with id "${id}" not found`);
  }

  const newChildren = cloneWithModification(doc.children, path, modify);
  if (checkDuplicates) {
    collectAllIds(newChildren);
  }

  return {
    ...doc,
    children: newChildren,
  };
}

/**
 * Retrieves a grape element by its ID.
 *
 * @param doc - The Grape document to search
 * @param id - The grape ID to find
 * @returns The grape Element if found, `null` otherwise
 *
 * @example
 * ```ts
 * const doc = grape(grape({ id: "intro" }, h(1, "Hello")));
 * const intro = get(doc, "intro");
 * console.log(intro?.children);
 * ```
 */
export function get(doc: Grape, id: string): GrapeElement | null {
  const path = findGrapePath(doc.children, id);
  if (!path) return null;
  return getByPath(doc.children, path) as GrapeElement;
}

/**
 * Checks if a grape with the given ID exists in the document.
 *
 * @param doc - The Grape document to search
 * @param id - The grape ID to check
 * @returns `true` if the grape exists, `false` otherwise
 *
 * @example
 * ```ts
 * if (has(doc, "footer")) {
 *   // Update existing footer
 * } else {
 *   // Create new footer
 * }
 * ```
 */
export function has(doc: Grape, id: string): boolean {
  return findGrapePath(doc.children, id) !== null;
}

/**
 * Returns a list of all grape IDs in the document.
 *
 * @param doc - The Grape document to scan
 * @returns Array of grape ID strings
 *
 * @example
 * ```ts
 * const doc = grape(
 *   grape({ id: "header" }, h(1, "Title")),
 *   grape({ id: "body" }, p("Content")),
 *   grape({ id: "footer" }, p("© 2024"))
 * );
 *
 * list(doc); // ["header", "body", "footer"]
 * ```
 */
export function list(doc: Grape): string[] {
  const ids = collectAllIds(doc.children);
  return Array.from(ids);
}

/**
 * Removes a grape from the document.
 *
 * @param doc - The Grape document
 * @param id - The ID of the grape to remove
 * @returns A new Grape document without the grape
 * @throws Error if the grape is not found
 *
 * @example
 * ```ts
 * const doc = grape(
 *   grape({ id: "header" }, h(1, "Title")),
 *   grape({ id: "temp" }, p("Remove me"))
 * );
 *
 * const updated = remove(doc, "temp");
 * ```
 */
export function remove(doc: Grape, id: string): Grape {
  return edit(doc, id, () => [], { checkDuplicates: false });
}

/**
 * Replaces a grape's content entirely.
 *
 * @param doc - The Grape document
 * @param id - The ID of the grape to replace
 * @param content - New content to replace the grape with
 * @returns A new Grape document with the replaced content
 * @throws Error if the grape is not found
 *
 * @example
 * ```ts
 * const updated = replace(doc, "body",
 *   grape({ id: "body" }, h(2, "New Heading"), p("New content"))
 * );
 * ```
 */
export function replace(doc: Grape, id: string, ...content: Content[]): Grape {
  const normalized = normalizeChildren(...content);
  return edit(doc, id, () => normalized);
}

/**
 * Appends content to the end of a grape.
 *
 * @param doc - The Grape document
 * @param id - The ID of the grape to append to
 * @param content - Content to append
 * @returns A new Grape document with the appended content
 * @throws Error if the grape is not found
 *
 * @example
 * ```ts
 * const doc = grape(grape({ id: "list" }, ul(li("Item 1"))));
 *
 * const updated = append(doc, "list", ul(li("Item 2")));
 * ```
 */
export function append(doc: Grape, id: string, ...content: Content[]): Grape {
  const normalized = normalizeChildren(...content);
  return edit(doc, id, (element) => {
    if (element.type !== "grape") {
      throw new Error(`Element with id "${id}" is not a grape`);
    }
    return [{
      ...element,
      children: [...element.children, ...normalized],
    }];
  });
}

/**
 * Prepends content to the beginning of a grape.
 *
 * @param doc - The Grape document
 * @param id - The ID of the grape to prepend to
 * @param content - Content to prepend
 * @returns A new Grape document with the prepended content
 * @throws Error if the grape is not found
 *
 * @example
 * ```ts
 * const doc = grape(grape({ id: "body" }, p("Existing content")));
 *
 * const updated = prepend(doc, "body", h(2, "New Header"));
 * ```
 */
export function prepend(doc: Grape, id: string, ...content: Content[]): Grape {
  const normalized = normalizeChildren(...content);
  return edit(doc, id, (element) => {
    if (element.type !== "grape") {
      throw new Error(`Element with id "${id}" is not a grape`);
    }
    return [{
      ...element,
      children: [...normalized, ...element.children],
    }];
  });
}

/**
 * Updates a grape's content while keeping the grape container intact.
 *
 * @param doc - The Grape document
 * @param id - The ID of the grape to update
 * @param content - New content for the grape
 * @returns A new Grape document with the updated grape content
 * @throws Error if the grape is not found
 *
 * @example
 * ```ts
 * const doc = grape(grape({ id: "body" }, p("Old content")));
 *
 * const updated = update(doc, "body", p("New content"));
 * // The "body" grape still exists, but with new content
 * ```
 */
export function update(doc: Grape, id: string, ...content: Content[]): Grape {
  const normalized = normalizeChildren(...content);
  return edit(doc, id, (element) => {
    if (element.type !== "grape") {
      throw new Error(`Element with id "${id}" is not a grape`);
    }
    return [{
      ...element,
      children: normalized,
    }];
  });
}
