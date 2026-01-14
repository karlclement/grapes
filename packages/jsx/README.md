# @grapes/jsx

JSX template layer for grapes. Write Markdown documents using JSX syntax—perfect for AI agents and dynamic context generation.

## Installation

```bash
pnpm add grapes @grapes/jsx
```

## Setup

Configure TypeScript to use the custom JSX runtime in `tsconfig.json`:

```json
{
  "compilerOptions": {
    "jsx": "react-jsx",
    "jsxImportSource": "@grapes/jsx"
  }
}
```

## Usage

```tsx
import { grape, render } from "@grapes/jsx";
import { Grape, H, P, Strong, Em, Link } from "@grapes/jsx";

const doc = grape(
  <Grape id="title">
    <H level={1}>My Document</H>
  </Grape>,
  <Grape id="intro">
    <P>
      Hello <Strong>world</Strong>! This is <Em>grapes</Em>.
    </P>
    <P>
      Check out <Link href="https://example.com">this link</Link>.
    </P>
  </Grape>
);

console.log(render(doc));
```

## Components

### Block Components

| Component | Props | Description |
|-----------|-------|-------------|
| `<Grape>` | `id?: string`, `format?: Format` | Container for transforms |
| `<H>` | `level: 1-6` | Heading |
| `<P>` | - | Paragraph |
| `<Ul>` | - | Unordered list |
| `<Ol>` | - | Ordered list |
| `<Li>` | - | List item |
| `<CodeBlock>` | `language: string` | Fenced code block |
| `<Blockquote>` | - | Blockquote |
| `<Hr>` | - | Horizontal rule |
| `<Table>` | `headers: Content[]`, `rows: Content[][]` | Table |

### Inline Components

| Component | Props | Description |
|-----------|-------|-------------|
| `<Em>` | - | Emphasis (*italic*) |
| `<Strong>` | - | Strong (**bold**) |
| `<Code>` | - | Inline code |
| `<Link>` | `href: string` | Link |
| `<Image>` | `src: string`, `alt?: string` | Image |
| `<Br>` | - | Line break |

## Re-exports

The following are re-exported from `grapes` for convenience:

- `grape` - Document builder
- `render` - Render to string (Markdown, XML, or HTML)
- `remove`, `replace`, `append`, `prepend`, `update` - Grape transforms
- `get`, `has`, `list` - Grape introspection
- Types: `GrapeElement`, `Element`, `ElementType`, `Content`, `Format`, `GrapeOptions`

## Example: Transforms with JSX

```tsx
import { grape, replace, render } from "@grapes/jsx";
import { Grape, H, P } from "@grapes/jsx";

const doc = grape(
  <Grape id="header"><H level={1}>Title</H></Grape>,
  <Grape id="body"><P>Original content</P></Grape>
);

// Replace grape content
const updated = replace(doc, "body", <P>Updated content</P>);

console.log(render(updated));
```

## Multi-Format Rendering

```tsx
import { grape, render } from "@grapes/jsx";
import { Grape, H, P } from "@grapes/jsx";

const doc = grape(
  <H level={1}>Report</H>,
  <Grape id="config" format="xml">
    <P>This section renders as XML</P>
  </Grape>
);

render(doc);              // Markdown (default)
render(doc, "xml");       // Full XML output
render(doc, "html");      // HTML output
```

## License

MIT
