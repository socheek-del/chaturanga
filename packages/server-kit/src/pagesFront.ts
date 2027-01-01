/**
 * Serves a product's static files from the repository's GitHub Pages site on the product's own address.
 *
 * GitHub allows one Pages site per repository, so every build lives in its own folder there. Each product's
 * Worker answers `/api` and `/ws` itself and passes every other request to this.
 */
export interface PagesEnv {
  /** This product's folder on GitHub Pages, without a trailing slash. */
  PAGES_BASE_URL: string;
  /** `spa` answers unknown page addresses with index.html; `404` answers them with 404.html. */
  PAGES_NOT_FOUND: 'spa' | '404';
  /** `1` for a product whose engine threads need a cross-origin isolated page. */
  PAGES_ISOLATED?: string;
}

const KEPT_HEADERS = ['content-type', 'content-length', 'content-encoding', 'content-range', 'accept-ranges', 'etag', 'last-modified'];
const CONDITIONAL_HEADERS = ['if-none-match', 'if-modified-since', 'range'];

/** Vite puts content-hashed files under /assets/, so those never change; everything else must be rechecked. */
function cacheControl(path: string, status: number): string {
  return path.startsWith('/assets/') && status === 200 ? 'public, max-age=31536000, immutable' : 'no-cache';
}

export async function servePage(request: Request, env: PagesEnv, fetcher: typeof fetch = fetch): Promise<Response> {
  if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Method not allowed', { status: 405 });
  const path = new URL(request.url).pathname;
  const headers = new Headers();
  for (const name of CONDITIONAL_HEADERS) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }
  const load = (file: string, init: RequestInit = { headers }) =>
    // GitHub answers a folder without its slash by redirecting to its own address, which must not leak out.
    fetcher(`${env.PAGES_BASE_URL}${file}`, { method: request.method, redirect: 'manual', ...init });

  let upstream = await load(path);
  let status = upstream.status;
  if (status === 404 || (status >= 300 && status < 400 && status !== 304)) {
    const isPage = !/\.[a-z0-9]+$/i.test(path);
    if (env.PAGES_NOT_FOUND === 'spa' && isPage) {
      upstream = await load('/index.html');
      status = upstream.status;
    } else {
      upstream = await load('/404.html', {});
      if (!upstream.ok) return new Response('Not found', { status: 404 });
      status = 404;
    }
  }

  const out = new Headers({ 'cache-control': cacheControl(path, status), 'x-content-type-options': 'nosniff' });
  for (const name of KEPT_HEADERS) {
    const value = upstream.headers.get(name);
    if (value) out.set(name, value);
  }
  if (env.PAGES_ISOLATED === '1') {
    out.set('cross-origin-opener-policy', 'same-origin');
    out.set('cross-origin-embedder-policy', 'require-corp');
  }
  return new Response(upstream.body, { status, headers: out });
}

/** Whether the product's own Worker answers this path. */
export function isServerPath(path: string): boolean {
  return path === '/api' || path.startsWith('/api/') || path.startsWith('/ws/');
}
