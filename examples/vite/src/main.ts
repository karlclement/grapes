import { grape, render, replace } from "grapes";
import { elements as jsxElements } from "./elements.grapes";
import { elements } from "./elements";

const app = document.getElementById("app")!;

const escapeHtml = (str: string) =>
  str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const elementsMarkdown = grape({ format: "markdown" }, elements());
const elementsXml = grape({ format: "xml" }, elements());
const elementsHtml = grape({ format: "html" }, elements());

const updatedElements = replace(
  elements(),
  "summary",
  grape({ id: "summary" }, grape.p("Updated summary: The project is complete!"))
);

const updatedElementsWithXml = replace(
  elements(),
  "summary",
  grape(
    { id: "summary", format: "xml" }, 
    grape(
      { id: "description" }, 
      grape.p("Updated summary: The project is complete!")
    )
  )
);

const updatedJsxElements = replace(
  jsxElements(),
  "summary",
  grape({ id: "summary" }, grape.p("Updated summary: The project is complete!"))
);

app.innerHTML = `
  <h2>Markdown Usage</h2>
  <pre>${render(elementsMarkdown)}</pre>

  <h2>XML Usage</h2>
  <pre>${escapeHtml(render(elementsXml))}</pre>

  <h2>HTML Usage</h2>
  <pre>${escapeHtml(render(elementsHtml))}</pre>

  <h2>XML nested in Markdown Usage</h2>
  <pre>${escapeHtml(render(updatedElementsWithXml))}</pre>
  
  <h2>JSX Components Usage</h2>
  <pre>${render(jsxElements())}</pre>

  <h2>Transform Markdown Usage</h2>
  <pre>${render(updatedElements)}</pre>
  
  <h2>JSX Components Transform Usage</h2>
  <pre>${render(updatedJsxElements)}</pre>

  
`;
