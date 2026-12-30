const REPO_RAW_BASE = "https://raw.githubusercontent.com/herbiveda/hv-organica/__SOURCE_COMMIT__/";
const RETREAT_PREFIX = "/retreat/";

function getContentType(path) {
  const ext = path.split(".").pop().toLowerCase();
  const types = { html:"text/html; charset=utf-8", css:"text/css; charset=utf-8", js:"application/javascript; charset=utf-8", mjs:"application/javascript; charset=utf-8", svg:"image/svg+xml", png:"image/png", jpg:"image/jpeg", jpeg:"image/jpeg", webp:"image/webp", woff:"font/woff", woff2:"font/woff2", ttf:"font/ttf", json:"application/json; charset=utf-8", xml:"application/xml; charset=utf-8" };
  return types[ext] || "application/octet-stream";
}

function rewriteFormSubmitForms(html, fromName) {
  return html.replace(/<form\\b[^>]*>[\\s\\S]*?<\\/form>/gi, (form) => {
    if (!/formsubmit\\.co/i.test(form)) return form;
    let updated = form.replace(/action\\s*=\\s*(["'])https?:\\/\\/(?:www\\.)?formsubmit\\.co\\/[^\"']*\\1/i, 'action="https://api.web3forms.com/submit"');
    updated = updated.replace(/\\bname=(["'])_subject\\1/gi, 'name="subject"').replace(/\\bname=(["'])_next\\1/gi, 'name="redirect"').replace(/<input\\b(?=[^>]*\\bname=["']_(?:template|url|autoresponse|honey|captcha)["'])[^>]*>\\s*/gi, "");
    const openTagEnd = updated.indexOf(">");
    if (openTagEnd === -1) return form;
    const hiddenFields = ['<input type="hidden" name="access_key" value="b3b4fbf7-d6be-4229-8af2-c23c067000a9">','<input type="hidden" name="from_name" value="' + fromName + '">','<input type="checkbox" name="botcheck" class="hidden" style="display:none">'].join("\\n            ") + "\\n            ";
    return updated.slice(0, openTagEnd + 1) + "\\n            " + hiddenFields + updated.slice(openTagEnd + 1);
  });
}

function rewriteRetreatHtml(html) {
  const rewritten = html.replace(/((?:href|src|poster|data-src)=["'])\\.\\/assets\\//gi, "$1/retreat/assets/").replace(/((?:href|src)=["'])\\.\\/favicon\\.svg/gi, "$1/retreat/favicon.svg").replace(/href=(["'])\\.\\/index\\.html\\1/gi, 'href="/"').replace(/href=(["'])\\.\\/contact\\.html/gi, 'href="/retreat/contact.html');
  return rewriteFormSubmitForms(rewritten, "Herbiveda Retreat");
}

export default {
  async fetch(request) {
    const incoming = new URL(request.url);
    const path = incoming.pathname;
    if (path === "/retreat") return Response.redirect(incoming.origin + RETREAT_PREFIX + incoming.search, 308);
    if (request.method !== "GET" && request.method !== "HEAD") return new Response("Method not allowed", { status: 405 });
    if (!path.startsWith(RETREAT_PREFIX)) return new Response("Not found", { status: 404 });
    let relativePath;
    try { relativePath = decodeURIComponent(path.slice(RETREAT_PREFIX.length)); } catch (_) { return new Response("Bad request", { status: 400 }); }
    if (relativePath === "index.html") return Response.redirect(incoming.origin + "/" + incoming.search, 302);
    if (!relativePath) relativePath = "retreat.html";
    const segments = relativePath.split("/");
    if (segments.some(segment => segment === "." || segment === ".." || segment === "")) return new Response("Bad request", { status: 400 });
    const sourceUrl = new URL(relativePath, REPO_RAW_BASE);
    sourceUrl.search = incoming.search;
    const upstream = await fetch(sourceUrl.toString(), { method: request.method, redirect: "follow" });
    if (!upstream.ok) return new Response("Retreat resource not found", { status: upstream.status === 404 ? 404 : 502, headers: { "cache-control": "no-store" } });
    const headers = new Headers(upstream.headers);
    const contentType = getContentType(relativePath);
    headers.set("content-type", contentType);
    headers.set("cache-control", contentType.startsWith("text/html") ? "no-store, max-age=0" : "public, max-age=300");
    headers.set("x-content-type-options", "nosniff");
    headers.delete("content-length"); headers.delete("content-encoding"); headers.delete("content-disposition");
    headers.delete("content-security-policy"); headers.delete("content-security-policy-report-only");
    if (contentType.startsWith("text/html")) {
      const html = await upstream.text();
      const rewritten = rewriteRetreatHtml(html);
      headers.delete("etag");
      return new Response(request.method === "HEAD" ? null : rewritten, { status: upstream.status, headers });
    }
    return new Response(request.method === "HEAD" ? null : upstream.body, { status: upstream.status, headers });
  }
};
