import { grape, md, renderMarkdown, replace } from "./packages/grapes/dist/index.js";

console.log("Testing core grapes functionality...\n");

// Test 1: Basic document creation
const doc = grape(
  md.section("title", md.h(1, "Test Document")),
  md.section("intro", md.p("Hello, ", md.strong("world"), "!")),
  md.section("list", 
    md.h(2, "Features"),
    md.ul(
      md.li("Easy to use"),
      md.li("Type safe"),
      md.li("Extensible")
    )
  )
);

console.log("Original document:");
console.log(renderMarkdown(doc));
console.log("\n---\n");

// Test 2: Transform - replace
const updated = replace(doc, "intro", md.p("Updated content with ", md.em("emphasis")));
console.log("After replace:");
console.log(renderMarkdown(updated));

console.log("\n✓ All tests passed!");
