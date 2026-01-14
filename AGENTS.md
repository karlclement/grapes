# Grapes Development Guide

## Project Structure

This is a pnpm monorepo with two packages:
- `packages/grapes` - Core Markdown builder library
- `packages/jsx` - JSX template layer

### Core Package Structure (`packages/grapes/src/`)

```
src/
├── core.ts          # grape() root function, normalizeChildren()
├── elements.ts      # Element factory functions (h, p, ul, ol, li, etc.)
├── grapes.ts        # Grape manipulation (get, has, list, append, prepend, replace, remove, update)
├── types.ts         # Type definitions (Grape, Element, Content, ElementType, Format)
├── utils.ts         # Utility functions (isElement)
├── internals.ts     # Internal exports for @grapes/jsx
├── index.ts         # Public API exports
├── render/
│   ├── index.ts     # render() - unified multi-format renderer
│   ├── markdown/    # Markdown serializer
│   ├── xml/         # XML serializer
│   └── html/        # HTML serializer
└── tests/           # Test files
```

### JSX Package Structure (`packages/jsx/src/`)

```
src/
├── components.ts      # JSX components (Grape, H, P, Ul, Ol, Li, etc.)
├── jsx-runtime.ts     # JSX runtime implementation
├── jsx-dev-runtime.ts # JSX dev runtime
└── index.ts           # Public API exports
```

## Commands

```bash
# Install dependencies
pnpm install

# Build all packages
pnpm build

# Run typechecking
pnpm typecheck

# Run tests
pnpm test

# Start Vite example
cd examples/vite && pnpm dev
```

## Available Elements

### Block Elements
- `grape(options?, ...children)` - Root document or named container (options: `{ id?, format? }`)
- `h(level, ...children)` - Heading (level 1-6)
- `p(...children)` - Paragraph
- `ul(...children)` - Unordered list
- `ol(...children)` - Ordered list
- `li(...children)` - List item
- `codeBlock(language, code)` - Fenced code block
- `blockquote(...children)` - Blockquote
- `hr()` - Horizontal rule
- `table(headers, rows)` - Table
- `fragment(...children)` - Fragment (flattened during normalization)

### Inline Elements
- `em(...children)` - Emphasis (italic)
- `strong(...children)` - Strong (bold)
- `code(value)` - Inline code
- `link(href, ...children)` - Link
- `image(src, alt?)` - Image
- `br()` - Line break

## Grape Operations

Grapes are identified by their `id` prop set via `grape({ id: "..." }, ...)`.

```typescript
import { grape, h, p, get, has, list, append, prepend, replace, remove, update } from "grapes";

const doc = grape(
  grape({ id: "header" }, h(1, "Title")),
  grape({ id: "body" }, p("Content"))
);

// Read operations
get(doc, id)        // Returns GrapeElement | null
has(doc, id)        // Returns boolean
list(doc)           // Returns string[] of all grape IDs

// Mutation operations (return new Grape)
append(doc, id, ...content)   // Add content to end of grape
prepend(doc, id, ...content)  // Add content to start of grape
replace(doc, id, ...content)  // Replace grape content entirely
remove(doc, id)               // Remove grape from document
update(doc, grapeElement)     // Replace grape with new element (by its id)
```

## Rendering

Three output formats are supported: `markdown`, `xml`, and `html`.

```typescript
import { grape, h, p, render } from "grapes";

const doc = grape(h(1, "Hello"), p("World"));

render(doc);              // Markdown (default)
render(doc, "markdown");  // "# Hello\n\nWorld\n"
render(doc, "xml");       // XML output
render(doc, "html");      // HTML output
```

### Mixed Format Documents

Nested grapes can specify different formats:

```typescript
const doc = grape(
  h(1, "Report"),
  grape({ id: "config", format: "xml" },
    p("Renders as XML")
  )
);

render(doc); // Root uses markdown, nested grape uses xml
```

## Key Design Decisions

1. **Children are normalized**: The `children` array only contains `string | number | Element`, never `null`, `undefined`, `boolean`, or nested arrays
2. **Fragments flatten**: Both `fragment` and `grape` (without id/format) are flattened during normalization
3. **Grapes have IDs**: Manipulation functions operate by ID via `grape({ id: "..." }, ...)`
4. **Immutable operations**: All mutation functions return new Grape documents
5. **Multi-format output**: Supports markdown, xml, and html rendering
6. **JSX pragma**: Use `/** @jsxImportSource @grapes/jsx */` at the top of JSX files or configure in tsconfig
7. **No React dependency**: Custom JSX runtime implementation
8. **Zero runtime dependencies**: Custom serializers for all formats

## TypeScript Configuration

- Root `tsconfig.json` contains shared settings
- Each package extends the root config
- JSX packages use `"jsx": "react-jsx"` and `"jsxImportSource": "@grapes/jsx"`

## Testing

Tests use Vitest. Run with:
```bash
pnpm test
```

Test files are located in `packages/grapes/src/tests/`.

## Adding New Features

When adding new elements:
1. Add type to `ElementType` union in `types.ts`
2. Add factory function in `elements.ts`
3. Add rendering logic in `render/markdown/index.ts`, `render/xml/index.ts`, `render/html/index.ts`
4. Add JSX component in `jsx/src/components.ts`
5. Export from `jsx/src/index.ts`
6. Add tests
