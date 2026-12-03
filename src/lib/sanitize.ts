/**
 * HTML content sanitizer to prevent stored and reflected XSS.
 * Strips script/style/svg/math/iframe/object/embed/base/meta/form tags,
 * inline event handlers, srcdoc, and dangerous javascript:/vbscript:/data: URIs.
 */
export function sanitizeHtml(html: string): string {
  if (!html || typeof html !== "string") return "";

  return html
    .replace(/<(script|style|iframe|object|embed|svg|math|form)\b[\s\S]*?<\/\1>/gi, "")
    .replace(/<(script|style|iframe|object|embed|svg|math|form|base|meta|link)\b[^>]*\/?>/gi, "")
    .replace(/\s(?:on\w+|srcdoc)\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(
      /(href|src|action|formaction|xlink:href)\s*=\s*(?:"\s*(?:javascript|vbscript|data\s*:\s*text\/html)[^"]*"|'\s*(?:javascript|vbscript|data\s*:\s*text\/html)[^']*')/gi,
      '$1="#"'
    );
}
