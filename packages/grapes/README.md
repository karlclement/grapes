# grapes

Immutable Markdown builder with nested transforms for browser and Node.js. Build and modify content blocks, then render to Markdown, XML, or HTML—perfect for AI agents and dynamic context generation.

## Installation

```bash
pnpm add grapes
```

## Usage

### Basic Example

```ts
import { grape, h, p, render } from "grapes";

const doc = grape(
  grape({ id: "title" }, h(1, "My Document")),
  grape({ id: "intro" }, p("Hello world"))
);

console.log(render(doc));
```

### Using the `grape` Namespace

All functions are also available on the `grape` object:

```ts
import { grape } from "grapes";

const doc = grape(
  grape({ id: "title" }, grape.h(1, "My Document")),
  grape({ id: "intro" }, grape.p("Hello world"))
);

console.log(grape.render(doc));
```

## API

### Core

- **grape(options?, ...children)** - Create a document or named container
  - `options.id` - Unique identifier for transforms
  - `options.format` - Override render format (`"markdown"`, `"xml"`, `"html"`)
- **render(doc, format?)** - Render document to string (default: `"markdown"`)

### Element Factories

**Block elements:**

| Function | Description |
|----------|-------------|
| `grape({ id }, ...children)` | Named container for transforms |
| `h(level, ...children)` | Heading (level 1-6) |
| `p(...children)` | Paragraph |
| `ul(...children)` | Unordered list |
| `ol(...children)` | Ordered list |
| `li(...children)` | List item |
| `codeBlock(language, code)` | Fenced code block |
| `blockquote(...children)` | Blockquote |
| `hr()` | Horizontal rule |
| `table(headers, rows)` | Table |
| `fragment(...children)` | Fragment (groups children, no output) |

**Inline elements:**

| Function | Description |
|----------|-------------|
| `em(...children)` | Emphasis (*italic*) |
| `strong(...children)` | Strong (**bold**) |
| `code(value)` | Inline code |
| `link(href, ...children)` | Link |
| `image(src, alt?)` | Image |
| `br()` | Line break |

### Grape Transforms

All transforms return a new document (immutable). Grapes are identified by their `id` prop.

| Function | Description |
|----------|-------------|
| `remove(doc, id)` | Remove grape by ID |
| `replace(doc, id, ...content)` | Replace grape content |
| `append(doc, id, ...content)` | Append content to grape |
| `prepend(doc, id, ...content)` | Prepend content to grape |
| `update(doc, grape)` | Replace grape with a new grape element |

### Grape Introspection

| Function | Description |
|----------|-------------|
| `get(doc, id)` | Get grape element by ID (or `null`) |
| `has(doc, id)` | Check if grape exists |
| `list(doc)` | Get array of all grape IDs |

### Example: Transforms

```ts
import { grape, p, replace, append, render } from "grapes";

const doc = grape(
  grape({ id: "intro" }, p("Original content"))
);

// Replace grape content
const updated = replace(doc, "intro", p("New content"));

// Append to grape
const extended = append(doc, "intro", p("Additional paragraph"));

console.log(render(updated));
```

### Multi-Format Rendering

```ts
import { grape, h, p, render } from "grapes";

const doc = grape(h(1, "Hello"), p("World"));

render(doc);              // Markdown (default)
render(doc, "markdown");  // "# Hello\n\nWorld\n"
render(doc, "xml");       // XML output
render(doc, "html");      // HTML output
```

### Mixed Format Documents

```ts
const doc = grape(
  h(1, "Report"),
  grape({ id: "config", format: "xml" },
    p("This section renders as XML")
  )
);

render(doc); // Root uses markdown, nested grape uses xml
```

## TypeScript

All types are exported:

```ts
import type { Grape, Element, ElementType, Content, Format, GrapeOptions } from "grapes";
```

| Type | Description |
|------|-------------|
| `Grape` | Root document type |
| `GrapeElement` | A grape element with optional id/format |
| `Element` | Any element node |
| `ElementType` | Union of all element type strings |
| `Content` | Valid child content (string, number, Element, arrays, etc.) |
| `Format` | Output format (`"markdown"` \| `"xml"` \| `"html"`) |
| `GrapeOptions` | Options for grape (`{ id?, format? }`) |

## Design Notes

- **Immutability**: All transforms return new documents; originals are never mutated.
- **Grape IDs**: Must be unique within a document. Duplicate IDs throw an error.
- **Normalization**: Children are automatically normalized (arrays flattened, nulls removed).
- **Multi-format**: Render to Markdown, XML, or HTML. Nested grapes can override format.

## License

MIT
