import type { Element, ElementType, Content } from "grapes";
import type { NormalizedContent } from "grapes/internals";
import { normalizeChildren } from "grapes/internals";

const toArray = (c?: Content): Content[] => (c === undefined ? [] : Array.isArray(c) ? c : [c]);

export function jsx(
  type: ElementType | ((props: any) => Element),
  props: Record<string, unknown> | null
): Element {
  if (typeof type === "function") {
    return type(props || {});
  }

  const { children, id, ...restProps } = props || {};
  const element: Element = {
    type,
    props: restProps,
    children: normalizeChildren(...toArray(children as Content)),
  } as Element;
  
  if (id !== undefined) {
    element.id = id as string;
  }
  
  return element;
}

export const jsxs = jsx;

export function Fragment({ children }: { children?: Content }): Element {
  return {
    type: "fragment",
    props: {},
    children: normalizeChildren(...toArray(children)),
  };
}
