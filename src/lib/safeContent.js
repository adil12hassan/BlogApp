import DOMPurify from "dompurify";

// Known dead links still stored in the database (project/profile entries
// created before these addresses changed). Normalise them at render time so
// visitors never hit a 404; the stored entries should still be corrected in
// the admin panel, after which these rules become harmless no-ops.
const KNOWN_LINK_FIXES = [
  // Velora website moved; the old Vercel address returns 404.
  [/^https?:\/\/velora-website-rho-three\.vercel\.app/i, "https://velorawebsite-tawny.vercel.app"],
  // GitHub/LinkedIn username is syedadilhassan (changed Jan 2027 from
  // adil12hassan); the hyphenated name 404s and old links still redirect,
  // but normalise both to the current username.
  [/^https?:\/\/(www\.)?github\.com\/(adil-12-hassan|adil12hassan)(?=\/|$)/i, "https://github.com/syedadilhassan"],
  [/^https?:\/\/(www\.)?linkedin\.com\/in\/(adil-12-hassan|adil12hassan)(?=\/|$)/i, "https://www.linkedin.com/in/syedadilhassan"],
];

export function safeUrl(value) {
  if (typeof value !== "string") return undefined;
  try {
    const url = new URL(value);
    if (!["https:", "http:"].includes(url.protocol)) return undefined;
    let href = url.href;
    for (const [pattern, replacement] of KNOWN_LINK_FIXES) {
      href = href.replace(pattern, replacement);
    }
    return href;
  } catch {
    return undefined;
  }
}

// The editor's text alignment is stored as style="text-align: …". Allow
// exactly that one declaration through; every other inline style (which
// could hide content, overlay UI, or load external resources) is removed.
let styleHookInstalled = false;
function installStyleHook() {
  if (styleHookInstalled) return;
  styleHookInstalled = true;
  DOMPurify.addHook("uponSanitizeAttribute", (node, data) => {
    if (data.attrName !== "style") return;
    const match = /text-align\s*:\s*(left|center|right|justify)/i.exec(
      data.attrValue || "",
    );
    if (match) {
      data.attrValue = `text-align: ${match[1].toLowerCase()}`;
    } else {
      data.keepAttr = false;
    }
  });
}

export function sanitizeContent(html) {
  installStyleHook();
  return DOMPurify.sanitize(html || "", {
    USE_PROFILES: { html: true },
    FORBID_TAGS: ["style", "form", "input", "button", "iframe"],
    // "style" is filtered by the hook above, not blanket-allowed.
    FORBID_ATTR: ["target"],
  });
}
