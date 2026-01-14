import { describe, it, expect } from "vitest";
import { grape } from "../../core.js";
import {
  h,
  p,
  ul,
  ol,
  li,
  codeBlock,
  blockquote,
  hr,
  table,
  em,
  strong,
  code,
  link,
  image,
  br,
} from "../../elements.js";
import { renderMarkdown } from "./index.js";

describe("renderMarkdown", () => {
  it("renders heading", () => {
    const doc = grape(h(1, "Title"));
    expect(renderMarkdown(doc)).toBe("# Title\n");
  });

  it("renders heading levels", () => {
    expect(renderMarkdown(grape(h(2, "H2")))).toBe("## H2\n");
    expect(renderMarkdown(grape(h(3, "H3")))).toBe("### H3\n");
    expect(renderMarkdown(grape(h(6, "H6")))).toBe("###### H6\n");
  });

  it("renders paragraph", () => {
    const doc = grape(p("Hello world"));
    expect(renderMarkdown(doc)).toBe("Hello world\n");
  });

  it("renders unordered list", () => {
    const doc = grape(ul(li("one"), li("two")));
    expect(renderMarkdown(doc)).toBe("- one\n- two\n");
  });

  it("renders ordered list", () => {
    const doc = grape(ol(li("first"), li("second")));
    expect(renderMarkdown(doc)).toBe("1. first\n2. second\n");
  });

  it("renders code block", () => {
    const doc = grape(codeBlock("ts", "const x = 1;"));
    expect(renderMarkdown(doc)).toBe("```ts\nconst x = 1;\n```\n");
  });

  it("renders blockquote", () => {
    const doc = grape(blockquote(p("quoted")));
    expect(renderMarkdown(doc)).toBe("> quoted\n");
  });

  it("renders horizontal rule", () => {
    const doc = grape(hr());
    expect(renderMarkdown(doc)).toBe("---\n");
  });

  it("renders table", () => {
    const doc = grape(table(["A", "B"], [["1", "2"]]));
    const output = renderMarkdown(doc);
    expect(output).toContain("| A");
    expect(output).toContain("| B");
    expect(output).toContain("| 1");
    expect(output).toContain("| 2");
  });

  it("renders emphasis", () => {
    const doc = grape(p("hello ", em("world")));
    expect(renderMarkdown(doc)).toBe("hello *world*\n");
  });

  it("renders strong", () => {
    const doc = grape(p("hello ", strong("world")));
    expect(renderMarkdown(doc)).toBe("hello **world**\n");
  });

  it("renders inline code", () => {
    const doc = grape(p("use ", code("code"), " here"));
    expect(renderMarkdown(doc)).toBe("use `code` here\n");
  });

  it("renders link", () => {
    const doc = grape(p(link("https://example.com", "click")));
    expect(renderMarkdown(doc)).toBe("[click](https://example.com)\n");
  });

  it("renders image", () => {
    const doc = grape(p(image("img.png", "alt text")));
    expect(renderMarkdown(doc)).toBe("![alt text](img.png)\n");
  });

  it("renders line break", () => {
    const doc = grape(p("line1", br(), "line2"));
    expect(renderMarkdown(doc)).toContain("line1");
    expect(renderMarkdown(doc)).toContain("line2");
  });

  it("renders grapes transparently", () => {
    const doc = grape(
      grape({ id: "intro" }, h(1, "Title"), p("content"))
    );
    expect(renderMarkdown(doc)).toBe("# Title\n\ncontent\n");
  });

  it("renders complex document", () => {
    const doc = grape(
      grape({ id: "header" }, h(1, "My Doc")),
      grape({ id: "body" },
        p("Hello ", strong("world"), "!"),
        ul(li("item 1"), li("item 2"))
      )
    );
    const output = renderMarkdown(doc);
    expect(output).toContain("# My Doc");
    expect(output).toContain("Hello **world**!");
    expect(output).toContain("- item 1");
    expect(output).toContain("- item 2");
  });

  it("renders code block without language", () => {
    const doc = grape(codeBlock("", "plain code"));
    expect(renderMarkdown(doc)).toBe("```\nplain code\n```\n");
  });

  it("escapes special characters in text", () => {
    const doc = grape(p("use *asterisks* and [brackets]"));
    expect(renderMarkdown(doc)).toBe("use \\*asterisks\\* and \\[brackets\\]\n");
  });

  it("adds blank lines between blocks", () => {
    const doc = grape(h(1, "Title"), p("Content"));
    expect(renderMarkdown(doc)).toBe("# Title\n\nContent\n");
  });

  it("escapes angle brackets to prevent XSS", () => {
    const doc = grape(p("<script>alert(1)</script>"));
    expect(renderMarkdown(doc)).toBe("\\<script\\>alert(1)\\</script\\>\n");
  });

  it("escapes angle brackets in headings", () => {
    const doc = grape(h(1, "Hello <world>"));
    expect(renderMarkdown(doc)).toBe("# Hello \\<world\\>\n");
  });
});
