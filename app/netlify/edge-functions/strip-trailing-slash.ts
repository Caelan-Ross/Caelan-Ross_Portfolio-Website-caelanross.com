/**
 * Netlify Edge Function that 301-redirects trailing-slash routes
 * (e.g. `/projects/`) to their canonical slash-free path (`/projects`).
 *
 * Netlify's `_redirects` normalizes trailing slashes before matching, so
 * redirect rules cannot strip trailing slashes without looping; handling
 * this at the edge avoids duplicate URLs cleanly.
 */
export default function stripTrailingSlash(request: Request): Response | undefined {
  const url = new URL(request.url);
  if (url.pathname.length > 1 && url.pathname.endsWith("/")) {
    url.pathname = url.pathname.replace(/\/+$/, "") || "/";
    return Response.redirect(url.toString(), 301);
  }
  return undefined;
}
