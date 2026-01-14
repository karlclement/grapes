import {
  Content,
  Format,
  GrapeElement,
  HeadingElement,
  ParagraphElement,
  UnorderedListElement,
  OrderedListElement,
  ListItemElement,
  CodeBlockElement,
  BlockquoteElement,
  HorizontalRuleElement,
  TableElement,
  LinkElement,
  ImageElement,
  EmphasisElement,
  StrongElement,
  CodeElement,
  BreakElement,
} from "grapes";
import { createElement } from "grapes";
import { normalizeChildren } from "grapes/internals";
import { grape as grapeCore } from "grapes";

const toArray = (c?: Content): Content[] => (c === undefined ? [] : Array.isArray(c) ? c : [c]);

export function Grape({ id, format, children }: { id?: string; format?: Format; children?: Content }): GrapeElement {
  if (id !== undefined || format !== undefined) {
    return grapeCore({ id, format }, ...toArray(children));
  }
  return grapeCore(...toArray(children));
}

export function H({ level, children }: { level: 1 | 2 | 3 | 4 | 5 | 6; children?: Content }): HeadingElement {
  return createElement("h", { level }, ...toArray(children));
}

export function P({ children }: { children?: Content }): ParagraphElement {
  return createElement("p", {}, ...toArray(children));
}

export function Ul({ children }: { children?: Content }): UnorderedListElement {
  return createElement("ul", {}, ...toArray(children));
}

export function Ol({ children }: { children?: Content }): OrderedListElement {
  return createElement("ol", {}, ...toArray(children));
}

export function Li({ children }: { children?: Content }): ListItemElement {
  return createElement("li", {}, ...toArray(children));
}

export function CodeBlock({ language, children }: { language: string; children: string }): CodeBlockElement {
  return createElement("codeBlock", { language }, children);
}

export function Blockquote({ children }: { children?: Content }): BlockquoteElement {
  return createElement("blockquote", {}, ...toArray(children));
}

export function Hr(): HorizontalRuleElement {
  return createElement("hr", {});
}

export function Table({ headers, rows }: { headers: Content[]; rows: Content[][] }): TableElement {
  const normalizedHeaders = normalizeChildren(...headers);
  const normalizedRows = rows.map((row) => normalizeChildren(...row));
  return createElement("table", { headers: normalizedHeaders, rows: normalizedRows });
}

export function Link({ href, children }: { href: string; children?: Content }): LinkElement {
  return createElement("link", { href }, ...toArray(children));
}

export function Image({ src, alt }: { src: string; alt?: string }): ImageElement {
  return createElement("image", { src, alt: alt ?? "" });
}

export function Em({ children }: { children?: Content }): EmphasisElement {
  return createElement("em", {}, ...toArray(children));
}

export function Strong({ children }: { children?: Content }): StrongElement {
  return createElement("strong", {}, ...toArray(children));
}

export function Code({ children }: { children: string }): CodeElement {
  return createElement("code", {}, children);
}

export function Br(): BreakElement {
  return createElement("br", {});
}
