import { describe, it, expect } from "vitest";
import { grape } from "../core.js";
import { normalizeChildren } from "../core.js";
import { h, p, fragment } from "../elements.js";

describe("normalizeChildren", () => {
  it("filters out null, undefined, and booleans", () => {
    const result = normalizeChildren("hello", null, undefined, true, false, "world");
    expect(result).toEqual(["hello", "world"]);
  });

  it("flattens nested arrays", () => {
    const result = normalizeChildren("a", ["b", ["c", "d"]], "e");
    expect(result).toEqual(["a", "b", "c", "d", "e"]);
  });

  it("unwraps fragment children", () => {
    const frag = fragment("inside", "fragment");
    const result = normalizeChildren("before", frag, "after");
    expect(result).toEqual(["before", "inside", "fragment", "after"]);
  });

  it("preserves strings and numbers", () => {
    const result = normalizeChildren("text", 42, 0, "more");
    expect(result).toEqual(["text", 42, 0, "more"]);
  });

  it("preserves grape with id (does not unwrap)", () => {
    const g = grape({ id: "section" }, p("content"));
    const result = normalizeChildren("before", g, "after");
    expect(result).toHaveLength(3);
    expect((result[1] as any).type).toBe("grape");
    expect((result[1] as any).id).toBe("section");
  });

  it("preserves grape with format (does not unwrap)", () => {
    const g = grape({ format: "xml" }, p("content"));
    const result = normalizeChildren("before", g, "after");
    expect(result).toHaveLength(3);
    expect((result[1] as any).format).toBe("xml");
  });
});

describe("grape", () => {
  it("creates a grape element with normalized children", () => {
    const doc = grape(
      grape({ id: "a" }, h(1, "Title")),
      null,
      grape({ id: "b" }, p("Content"))
    );

    expect(doc.type).toBe("grape");
    expect(doc.children).toHaveLength(2);
    expect((doc.children[0] as any).id).toBe("a");
    expect((doc.children[1] as any).id).toBe("b");
  });

  it("returns empty children for empty input", () => {
    const doc = grape();
    expect(doc.type).toBe("grape");
    expect(doc.children).toEqual([]);
  });

  it("accepts options with id", () => {
    const doc = grape({ id: "main" }, p("content"));
    expect(doc.type).toBe("grape");
    expect(doc.id).toBe("main");
    expect(doc.children).toHaveLength(1);
  });

  it("accepts options with format", () => {
    const doc = grape({ format: "xml" }, p("content"));
    expect(doc.type).toBe("grape");
    expect(doc.format).toBe("xml");
  });

  it("accepts options with both id and format", () => {
    const doc = grape({ id: "config", format: "xml" }, p("content"));
    expect(doc.id).toBe("config");
    expect(doc.format).toBe("xml");
  });

  it("works without options", () => {
    const doc = grape(p("one"), p("two"));
    expect(doc.type).toBe("grape");
    expect(doc.id).toBeUndefined();
    expect(doc.format).toBeUndefined();
    expect(doc.children).toHaveLength(2);
  });

  it("handles empty options object", () => {
    const doc = grape({}, p("content"));
    expect(doc.type).toBe("grape");
    expect(doc.id).toBeUndefined();
    expect(doc.children).toHaveLength(1);
  });
});
