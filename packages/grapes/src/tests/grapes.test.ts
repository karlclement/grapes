import { describe, it, expect } from "vitest";
import { grape } from "../core.js";
import { h, p } from "../elements.js";
import {
  remove,
  replace,
  append,
  prepend,
  update,
  get,
  has,
  list,
} from "../grapes.js";

describe("remove", () => {
  it("removes grape by id", () => {
    const doc = grape(
      grape({ id: "a" }, p("A")),
      grape({ id: "b" }, p("B")),
      grape({ id: "c" }, p("C"))
    );
    const result = remove(doc, "b");
    expect(result.children).toHaveLength(2);
    expect(list(result)).toEqual(["a", "c"]);
  });

  it("throws for non-existent grape", () => {
    const doc = grape(grape({ id: "a" }, p("A")));
    expect(() => remove(doc, "missing")).toThrow('Grape with id "missing" not found');
  });
});

describe("replace", () => {
  it("replaces grape content", () => {
    const doc = grape(grape({ id: "a" }, p("old")));
    const result = replace(doc, "a", p("new"));
    expect(result.children).toHaveLength(1);
    expect((result.children[0] as any).type).toBe("p");
  });

  it("throws for non-existent grape", () => {
    const doc = grape(grape({ id: "a" }, p("A")));
    expect(() => replace(doc, "missing", p("new"))).toThrow('Grape with id "missing" not found');
  });
});

describe("append", () => {
  it("appends content to grape", () => {
    const doc = grape(grape({ id: "a" }, p("first")));
    const result = append(doc, "a", p("second"));
    const sec = get(result, "a")!;
    expect(sec.children).toHaveLength(2);
    expect((sec.children[0] as any).children[0]).toBe("first");
    expect((sec.children[1] as any).children[0]).toBe("second");
  });
});

describe("prepend", () => {
  it("prepends content to grape", () => {
    const doc = grape(grape({ id: "a" }, p("second")));
    const result = prepend(doc, "a", p("first"));
    const sec = get(result, "a")!;
    expect(sec.children).toHaveLength(2);
    expect((sec.children[0] as any).children[0]).toBe("first");
    expect((sec.children[1] as any).children[0]).toBe("second");
  });
});

describe("update", () => {
  it("updates grape content while keeping container", () => {
    const doc = grape(grape({ id: "a" }, p("old")));
    const result = update(doc, "a", h(1, "New"), p("content"));
    const sec = get(result, "a")!;
    expect(sec.children).toHaveLength(2);
    expect(sec.id).toBe("a");
  });

  it("preserves grape id and format", () => {
    const doc = grape(grape({ id: "a", format: "xml" }, p("old")));
    const result = update(doc, "a", p("new"));
    const sec = get(result, "a")!;
    expect(sec.id).toBe("a");
    expect(sec.format).toBe("xml");
  });

  it("throws for non-existent grape", () => {
    const doc = grape(grape({ id: "a" }, p("A")));
    expect(() => update(doc, "missing", p("new"))).toThrow(
      'Grape with id "missing" not found'
    );
  });
});

describe("get", () => {
  it("returns grape by id", () => {
    const doc = grape(grape({ id: "a" }, p("content")));
    const sec = get(doc, "a");
    expect(sec).not.toBeNull();
    expect(sec!.id).toBe("a");
  });

  it("returns null for non-existent grape", () => {
    const doc = grape(grape({ id: "a" }, p("content")));
    expect(get(doc, "missing")).toBeNull();
  });

  it("finds nested grapes", () => {
    const doc = grape(
      grape({ id: "outer" }, grape({ id: "inner" }, p("nested")))
    );
    const inner = get(doc, "inner");
    expect(inner).not.toBeNull();
    expect(inner!.id).toBe("inner");
  });
});

describe("has", () => {
  it("returns true if grape exists", () => {
    const doc = grape(grape({ id: "a" }, p("A")));
    expect(has(doc, "a")).toBe(true);
  });

  it("returns false if grape does not exist", () => {
    const doc = grape(grape({ id: "a" }, p("A")));
    expect(has(doc, "missing")).toBe(false);
  });
});

describe("list", () => {
  it("returns all grape ids", () => {
    const doc = grape(
      grape({ id: "a" }, p("A")),
      grape({ id: "b" }, p("B")),
      grape({ id: "c" }, p("C"))
    );
    expect(list(doc)).toEqual(["a", "b", "c"]);
  });

  it("includes nested grape ids", () => {
    const doc = grape(
      grape({ id: "outer" }, grape({ id: "inner" }, p("nested")))
    );
    expect(list(doc)).toEqual(["outer", "inner"]);
  });

  it("returns empty array for no grapes with ids", () => {
    const doc = grape(p("no grapes"));
    expect(list(doc)).toEqual([]);
  });
});

describe("duplicate grape ids", () => {
  it("throws when replace creates duplicate ids", () => {
    const doc = grape(
      grape({ id: "a" }, p("A")),
      grape({ id: "b" }, p("B"))
    );
    expect(() => replace(doc, "b", grape({ id: "a" }, p("duplicate")))).toThrow(
      "Duplicate grape id: a"
    );
  });
});

describe("root metadata preservation", () => {
  it("preserves root id and format on append", () => {
    const doc = grape({ id: "root", format: "xml" },
      grape({ id: "section" }, p("A"))
    );
    const result = append(doc, "section", p("B"));
    expect(result.id).toBe("root");
    expect(result.format).toBe("xml");
  });

  it("preserves root id and format on prepend", () => {
    const doc = grape({ id: "root", format: "html" },
      grape({ id: "section" }, p("A"))
    );
    const result = prepend(doc, "section", p("B"));
    expect(result.id).toBe("root");
    expect(result.format).toBe("html");
  });

  it("preserves root id and format on replace", () => {
    const doc = grape({ id: "root", format: "xml" },
      grape({ id: "section" }, p("A"))
    );
    const result = replace(doc, "section", p("B"));
    expect(result.id).toBe("root");
    expect(result.format).toBe("xml");
  });

  it("preserves root id and format on remove", () => {
    const doc = grape({ id: "root", format: "xml" },
      grape({ id: "section" }, p("A"))
    );
    const result = remove(doc, "section");
    expect(result.id).toBe("root");
    expect(result.format).toBe("xml");
  });

  it("preserves root id and format on update", () => {
    const doc = grape({ id: "root", format: "xml" },
      grape({ id: "section" }, p("A"))
    );
    const result = update(doc, "section", p("B"));
    expect(result.id).toBe("root");
    expect(result.format).toBe("xml");
  });
});
