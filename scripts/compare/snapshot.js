// Runs inside the page (injected by scripts/compare-styles.mjs).
// Returns one record per element under <body>, in document order, with every
// computed property of the element and of the pseudo-elements it renders.
(() => {
  const SKIP_TAGS = new Set(["SCRIPT", "STYLE", "LINK", "META", "TITLE", "HEAD", "NOSCRIPT"]);

  function readStyles(element, pseudo) {
    const computed = window.getComputedStyle(element, pseudo || undefined);
    if (pseudo === "::before" || pseudo === "::after") {
      const content = computed.getPropertyValue("content");
      if (content === "none" || content === "normal") return null;
    }
    const out = {};
    for (let i = 0; i < computed.length; i++) {
      const prop = computed[i];
      out[prop] = computed.getPropertyValue(prop);
    }
    return out;
  }

  function ownText(element) {
    let text = "";
    for (const node of element.childNodes) {
      if (node.nodeType === Node.TEXT_NODE) text += node.textContent;
    }
    return text.trim().slice(0, 24);
  }

  const elements = [...document.body.querySelectorAll("*")].filter(
    (element) =>
      !SKIP_TAGS.has(element.tagName) && element.id !== "root" && !element.closest("[data-compare-skip]")
  );

  return elements.map((element) => {
    const record = {
      tag: element.tagName.toLowerCase(),
      slot: element.getAttribute("data-slot") || "",
      text: ownText(element),
      styles: { "": readStyles(element, "") },
    };
    for (const pseudo of ["::before", "::after"]) {
      const styles = readStyles(element, pseudo);
      if (styles) record.styles[pseudo] = styles;
    }
    if (element.tagName === "INPUT" || element.tagName === "TEXTAREA") {
      record.styles["::placeholder"] = readStyles(element, "::placeholder");
    }
    return record;
  });
})()
