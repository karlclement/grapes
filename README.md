# Grapes

Immutable Markdown builder with nested transforms. Build content blocks, modify them as you go, and output to Markdown, XML, or HTML—perfect for AI agents and dynamic context generation.

## Packages

- **grapes** - Core Markdown builder
- **@grapes/jsx** - JSX template layer

## Quick Start

### Non-JSX Usage

```bash
pnpm add grapes
```

```ts
import { grape, h, p, render } from "grapes";

const doc = grape(
  grape({ id: "title" }, h(1, "Weekly Report")),
  grape({ id: "summary" }, p("Hello world"))
);

console.log(render(doc));
```

### JSX Usage

```bash
pnpm add grapes @grapes/jsx
```

Configure TypeScript (`tsconfig.json`):

```json
{
  "compilerOptions": {
    "jsx": "react-jsx",
    "jsxImportSource": "@grapes/jsx"
  }
}
```

Create a file (e.g., `weekly.tsx`):

```tsx
import { grape, render } from "@grapes/jsx";
import { Grape, H, P, Strong } from "@grapes/jsx";

const doc = grape(
  <Grape id="title"><H level={1}>Weekly Report</H></Grape>,
  <Grape id="summary"><P>Hello <Strong>world</Strong>!</P></Grape>
);

console.log(render(doc));
```

## Elements

### Block Elements

| Function | JSX | Description |
|----------|-----|-------------|
| `h(level, ...children)` | `<H level={1}>` | Heading (1-6) |
| `p(...children)` | `<P>` | Paragraph |
| `ul(...children)` | `<Ul>` | Unordered list |
| `ol(...children)` | `<Ol>` | Ordered list |
| `li(...children)` | `<Li>` | List item |
| `codeBlock(language, code)` | `<CodeBlock language="">` | Fenced code block |
| `blockquote(...children)` | `<Blockquote>` | Block quote |
| `hr()` | `<Hr />` | Horizontal rule |
| `table(headers, rows)` | `<Table headers={[]} rows={[]}>` | Table |
| `grape({ id }, ...children)` | `<Grape id="">` | Named container for transforms |
| `fragment(...children)` | — | Fragment wrapper |

### Inline Elements

| Function | JSX | Description |
|----------|-----|-------------|
| `strong(...children)` | `<Strong>` | Bold text |
| `em(...children)` | `<Em>` | Italic text |
| `code(value)` | `<Code>` | Inline code |
| `link(href, ...children)` | `<Link href="">` | Hyperlink |
| `image(src, alt?)` | `<Image src="" alt="">` | Image |
| `br()` | `<Br />` | Line break |

## Grape Operations

All operations return new documents (immutable). Grapes are identified by their `id` prop.

```ts
import { 
  grape, p, h,
  replace, append, prepend, remove, update,
  get, has, list
} from "grapes";

const doc = grape(
  grape({ id: "intro" }, p("Hello")),
  grape({ id: "body" }, p("Content"))
);

// Replace grape content
const replaced = replace(doc, "intro", p("New intro"));

// Append to grape
const extended = append(doc, "body", p("More content"));

// Prepend to grape
const prefixed = prepend(doc, "body", p("Before content"));

// Remove grape
const removed = remove(doc, "intro");

// Update entire grape
const updated = update(doc, grape({ id: "intro" }, p("Replaced content")));

// Read operations
const intro = get(doc, "intro");     // GrapeElement | null
const exists = has(doc, "intro");    // boolean
const ids = list(doc);               // string[]
```

## Multi-Format Rendering

Grapes supports three output formats: Markdown, XML, and HTML.

```ts
import { grape, h, p, render } from "grapes";

const doc = grape(
  h(1, "Hello World"),
  p("Welcome!")
);

render(doc);              // Markdown (default)
render(doc, "markdown");  // Explicit Markdown
render(doc, "xml");       // XML output
render(doc, "html");      // HTML output
```

### Mixed Format Documents

Nested grapes can have different formats:

```ts
const doc = grape(
  h(1, "Report"),
  grape({ id: "config", format: "xml" },
    p("This section renders as XML")
  ),
  p("Back to Markdown")
);

render(doc); // Root uses markdown, nested grape uses xml
```

## Key Features

- **Immutable transforms** - All operations return new documents
- **ID-based editing** - Target content blocks by ID
- **TypeScript-first** - Full type safety
- **Dual API** - Use functions or JSX
- **Multi-format output** - Render to Markdown, XML, or HTML
- **Zero runtime dependencies** - Custom AST for complete control

## Development

```bash
pnpm install
pnpm build
pnpm test
pnpm typecheck
```

## Monorepo Structure

```
grapes/
├── packages/
│   ├── grapes/      # Core package
│   └── jsx/         # @grapes/jsx package
└── examples/
    └── vite/        # Vite example app
```

## Documentation

- [grapes](packages/grapes/README.md)
- [@grapes/jsx](packages/jsx/README.md)

## License

MIT
