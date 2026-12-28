const DANGEROUS_ELEMENTS = "script,style,iframe,object,embed,link,meta";
const DANGEROUS_URL = /^\s*(javascript|data):/i;

/**
 * Defence in depth for pasted HTML. The Tiptap schema is the primary
 * allow-list; this removes active content before ProseMirror ever sees it.
 */
export function sanitizePastedHtml(html: string): string {
  const document = new DOMParser().parseFromString(html, "text/html");

  document.querySelectorAll(DANGEROUS_ELEMENTS).forEach((element) => {
    element.remove();
  });

  document.querySelectorAll("*").forEach((element) => {
    for (const attribute of Array.from(element.attributes)) {
      const name = attribute.name.toLowerCase();

      if (name.startsWith("on") || name === "srcdoc") {
        element.removeAttribute(attribute.name);
        continue;
      }

      if (
        (name === "href" || name === "src" || name === "xlink:href") &&
        DANGEROUS_URL.test(attribute.value)
      ) {
        element.removeAttribute(attribute.name);
      }
    }
  });

  return document.body.innerHTML;
}
