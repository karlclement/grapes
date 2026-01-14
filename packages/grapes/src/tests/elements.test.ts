import { describe, it, expect } from "vitest";
import {
  createElement,
  h,
  p,
  ul,
  ol,
  li,
  codeBlock,
  blockquote,
  hr,
  table,
  fragment,
  em,
  strong,
  code,
  link,
  image,
  br,
} from "../elements.js";

describe("createElement", () => {
  it("creates element with type, props, and normalized children", () => {
    const el = createElement("p", {}, "hello", null as any, "world");
    expect(el.type).toBe("p");
    expect(el.props).toEqual({});
    expect(el.children).toEqual(["hello", "world"]);
  });
});

describe("block elements", () => {
  it("h creates heading with level", () => {
    const el = h(2, "Title");
    expect(el.type).toBe("h");
    expect(el.props.level).toBe(2);
    expect(el.children).toEqual(["Title"]);
  });

  it("p creates paragraph", () => {
    const el = p("text");
    expect(el.type).toBe("p");
    expect(el.children).toEqual(["text"]);
  });

  it("ul creates unordered list", () => {
    const el = ul(li("item"));
    expect(el.type).toBe("ul");
    expect(el.children).toHaveLength(1);
  });

  it("ol creates ordered list", () => {
    const el = ol(li("item"));
    expect(el.type).toBe("ol");
    expect(el.children).toHaveLength(1);
  });

  it("li creates list item", () => {
    const el = li("content");
    expect(el.type).toBe("li");
    expect(el.children).toEqual(["content"]);
  });

  it("codeBlock creates code block with language", () => {
    const el = codeBlock("ts", "const x = 1;");
    expect(el.type).toBe("codeBlock");
    expect(el.props.language).toBe("ts");
    expect(el.children).toEqual(["const x = 1;"]);
  });

  it("blockquote creates blockquote", () => {
    const el = blockquote("quoted");
    expect(el.type).toBe("blockquote");
    expect(el.children).toEqual(["quoted"]);
  });

  it("hr creates horizontal rule", () => {
    const el = hr();
    expect(el.type).toBe("hr");
    expect(el.children).toEqual([]);
  });

  it("table normalizes headers and rows", () => {
    const el = table(["A", "B"], [["1", "2"], ["3", "4"]]);
    expect(el.type).toBe("table");
    expect(el.props.headers).toEqual(["A", "B"]);
    expect(el.props.rows).toEqual([["1", "2"], ["3", "4"]]);
  });

  it("table filters null from headers and rows", () => {
    const el = table(["A", null as any, "B"], [["1", null as any]]);
    expect(el.props.headers).toEqual(["A", "B"]);
    expect(el.props.rows).toEqual([["1"]]);
  });

  it("fragment creates fragment", () => {
    const el = fragment("a", "b");
    expect(el.type).toBe("fragment");
    expect(el.children).toEqual(["a", "b"]);
  });
});

describe("inline elements", () => {
  it("em creates emphasis", () => {
    const el = em("italic");
    expect(el.type).toBe("em");
    expect(el.children).toEqual(["italic"]);
  });

  it("strong creates strong", () => {
    const el = strong("bold");
    expect(el.type).toBe("strong");
    expect(el.children).toEqual(["bold"]);
  });

  it("code creates inline code", () => {
    const el = code("code");
    expect(el.type).toBe("code");
    expect(el.children).toEqual(["code"]);
  });

  it("link creates link with href", () => {
    const el = link("https://example.com", "click");
    expect(el.type).toBe("link");
    expect(el.props.href).toBe("https://example.com");
    expect(el.children).toEqual(["click"]);
  });

  it("image creates image with src and alt", () => {
    const el = image("img.png", "description");
    expect(el.type).toBe("image");
    expect(el.props.src).toBe("img.png");
    expect(el.props.alt).toBe("description");
  });

  it("image defaults alt to empty string", () => {
    const el = image("img.png");
    expect(el.props.alt).toBe("");
  });

  it("br creates line break", () => {
    const el = br();
    expect(el.type).toBe("br");
    expect(el.children).toEqual([]);
  });
});
