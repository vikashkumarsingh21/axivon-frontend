export function serializeJsonLd(value: object): string {
  // Keep the serialized data inside its script element when rendered into HTML.
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
