// Pages opened on the second address (wizdesigns-store.vercel.app, used by the second Pinterest account)
// name that address in their canonical link, og:url and og:image tags, and carry only that account's
// Pinterest site-claim tag. Pages on wizdesigns.vercel.app are never touched: the middleware returns
// at once for any other host, and on any error it lets the page through unchanged.
export const config = {
  matcher: ["/", "/((?!api/|images/|assets/|pwa/|fonts/).*)"]
};

const MAIN = "https://wizdesigns.vercel.app";
const STORE_HOST = "wizdesigns-store.vercel.app";
const STORE = "https://" + STORE_HOST;
// Pinterest claim tag of the first account (claimed wizdesigns.vercel.app); the second account's tag stays.
const FIRST_ACCOUNT_TAG = /<meta name="p:domain_verify" content="0ecd7e0c532211a0533934e5d163df89"\s*\/?>\s*/g;

export default async function middleware(request) {
  try {
    const url = new URL(request.url);
    if (url.hostname !== STORE_HOST) return;
    if (request.method !== "GET" && request.method !== "HEAD") return;
    if (request.headers.get("x-wiz-store-mw")) return;
    if (/\.[a-z0-9]+$/i.test(url.pathname) && !/\.html?$/i.test(url.pathname)) return;
    const headers = new Headers(request.headers);
    headers.set("x-wiz-store-mw", "1");
    const res = await fetch(url.toString(), { headers, redirect: "manual" });
    const type = res.headers.get("content-type") || "";
    if (res.status !== 200 || !type.includes("text/html")) return res;
    const html = (await res.text()).split(MAIN).join(STORE).replace(FIRST_ACCOUNT_TAG, "");
    const out = new Headers(res.headers);
    out.delete("content-length");
    out.delete("content-encoding");
    out.delete("etag");
    out.set("x-wiz-store-meta", "1");
    return new Response(request.method === "HEAD" ? null : html, { status: 200, headers: out });
  } catch (e) {
    return;
  }
}
