import { grape as grapeCore } from "./core.js";
import * as elements from "./elements.js";
import * as grapes from "./grapes.js";
import * as render from "./render/index.js";

export type { 
  Grape, 
  Element, 
  ElementType, 
  ElementOfType,
  Content,
  Format,
  GrapeOptions,
  GrapeElement,
  FragmentElement,
  HeadingElement,
  ParagraphElement,
  UnorderedListElement,
  OrderedListElement,
  ListItemElement,
  CodeBlockElement,
  BlockquoteElement,
  HorizontalRuleElement,
  TableElement,
  EmphasisElement,
  StrongElement,
  CodeElement,
  LinkElement,
  ImageElement,
  BreakElement,
} from "./types.js";

export * from "./elements.js";
export * from "./grapes.js";
export * from "./render/index.js";

export const grape = Object.assign(grapeCore, {
  ...elements,
  ...grapes,
  ...render,
});
