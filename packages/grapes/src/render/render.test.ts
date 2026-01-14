import { describe, it, expect } from "vitest";
import { grape } from "../core.js";
import { h, p } from "../elements.js";
import { render } from "./index.js";

describe("render", () => {
  it("defaults to markdown when no format specified", () => {
    const doc = grape(h(1, "Title"), p("Content"));
    const output = render(doc);
    expect(output).toBe("# Title\n\nContent\n");
  });

  it("uses doc.format when no explicit format provided", () => {
    const doc = grape({ format: "xml" }, p("Content"));
    const output = render(doc);
    expect(output).toContain("<p>Content</p>");
  });

  it("explicit format takes precedence over doc.format", () => {
    // A grape without format on the root, but explicit format passed to render
    const doc = grape(p("Content"));
    const mdOutput = render(doc, "markdown");
    const xmlOutput = render(doc, "xml");
    const htmlOutput = render(doc, "html");
    
    expect(mdOutput).toBe("Content\n");
    expect(xmlOutput).toContain("<p>Content</p>");
    expect(htmlOutput).toContain("<p>Content</p>");
  });

  it("delegates nested xml grape when rendering markdown", () => {
    const doc = grape(
      h(1, "Report"),
      grape({ id: "config", format: "xml" }, p("value"))
    );
    const output = render(doc);
    expect(output).toContain("# Report");
    expect(output).toContain("<config>");
    expect(output).toContain("<p>value</p>");
    expect(output).toContain("</config>");
  });

  it("delegates nested html grape when rendering markdown", () => {
    const doc = grape(
      h(1, "Report"),
      grape({ id: "widget", format: "html" }, p("content"))
    );
    const output = render(doc);
    expect(output).toContain("# Report");
    expect(output).toContain('<div id="widget">');
    expect(output).toContain("<p>content</p>");
  });

  it("delegates nested markdown grape when rendering xml", () => {
    const doc = grape({ format: "xml" },
      grape({ id: "notes", format: "markdown" }, h(1, "Note"), p("text"))
    );
    const output = render(doc);
    expect(output).toContain("# Note");
    expect(output).toContain("text");
  });

  it("renders to html format", () => {
    const doc = grape(h(1, "Title"), p("Content"));
    const output = render(doc, "html");
    expect(output).toContain("<h1>Title</h1>");
    expect(output).toContain("<p>Content</p>");
  });

  it("renders to xml format", () => {
    const doc = grape(h(1, "Title"), p("Content"));
    const output = render(doc, "xml");
    expect(output).toContain("<h1>Title</h1>");
    expect(output).toContain("<p>Content</p>");
  });
});
