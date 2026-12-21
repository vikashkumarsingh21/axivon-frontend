import { parseFragment, type DefaultTreeAdapterTypes } from "parse5";

const allowedTags = new Set("p br hr h1 h2 h3 h4 h5 h6 strong b em i u s ul ol li blockquote pre code a img figure figcaption table thead tbody tr th td span div".split(" "));
const voidTags = new Set(["br", "hr", "img"]);
const discard = new Set(["script", "style", "template", "iframe", "object", "form", "textarea", "noscript"]);

function escape(value: string): string {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

function articleUrl(value: string, anchor: boolean): boolean {
  if (value !== value.trim() || /[\\\u0000-\u0020\u007f]/.test(value) || value.startsWith("//")) return false;
  if (value.startsWith("/") || (anchor && value.startsWith("#"))) return true;
  try {
    const url = new URL(value);
    return !url.username && !url.password && (["https:", "http:"].includes(url.protocol) || (anchor && url.protocol === "mailto:"));
  } catch { return false; }
}

function render(node: DefaultTreeAdapterTypes.ChildNode): string {
  if (node.nodeName === "#text" && "value" in node) return escape(node.value);
  if (!("tagName" in node) || node.namespaceURI !== "http://www.w3.org/1999/xhtml" || discard.has(node.tagName)) return "";
  const tag = node.tagName;
  const children = node.childNodes.map(render).join("");
  if (!allowedTags.has(tag)) return children;
  const attrs = node.attrs.filter(({ name, value, namespace }) => !namespace && (
    name === "title" || (tag === "img" && name === "alt") ||
    (tag === "a" && name === "href" && articleUrl(value, true)) ||
    (tag === "img" && name === "src" && articleUrl(value, false))
  )).map(({ name, value }) => ' ' + name + '="' + escape(value) + '"').join("");
  return "<" + tag + attrs + ">" + (voidTags.has(tag) ? "" : children + "</" + tag + ">");
}

export function sanitizeHtml(html: string): string {
  return typeof html === "string" ? parseFragment(html).childNodes.map(render).join("") : "";
}
