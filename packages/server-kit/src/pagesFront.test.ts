import { describe, expect, it } from 'vitest';
import { isServerPath, type PagesEnv, servePage } from './pagesFront';

const env: PagesEnv = { PAGES_BASE_URL: 'https://owner.github.io/repo/chess', PAGES_NOT_FOUND: 'spa' };
const files: Record<string, string> = { '/': 'home', '/index.html': 'home', '/assets/app-1.js': 'code', '/404.html': 'missing' };

function github(seen: string[] = [], served = files) {
  return (async (input: string) => {
    const path = input.replace(env.PAGES_BASE_URL, '');
    seen.push(path);
    if (path === '/engine') return new Response(null, { status: 301, headers: { location: `${input}/` } });
    const body = served[path];
    return new Response(body ?? 'github 404', { status: body ? 200 : 404, headers: { 'x-github-request-id': 'x', etag: '"1"' } });
  }) as unknown as typeof fetch;
}
const get = (path: string, over: Partial<PagesEnv> = {}, served = files) =>
  servePage(new Request(`https://chess.example${path}`), { ...env, ...over }, github([], served));

describe('servePage', () => {
  it('serves a file from the product folder without GitHub headers', async () => {
    const response = await get('/');
    expect(await response.text()).toBe('home');
    expect(response.headers.get('cache-control')).toBe('no-cache');
    expect(response.headers.get('etag')).toBe('"1"');
    expect(response.headers.has('x-github-request-id')).toBe(false);
  });

  it('caches only hashed assets that exist', async () => {
    expect((await get('/assets/app-1.js')).headers.get('cache-control')).toContain('immutable');
    const gone = await get('/assets/app-0.js');
    expect(gone.status).toBe(404);
    expect(gone.headers.get('cache-control')).toBe('no-cache');
  });

  it.each(['/play/online/ABCD', '/engine'])('answers the page address %s with the app', async (path) => {
    const response = await get(path);
    expect(response.status).toBe(200);
    expect(response.headers.has('location')).toBe(false);
    expect(await response.text()).toBe('home');
  });

  it('answers unknown addresses of a plain site with its 404 page', async () => {
    const response = await get('/nope', { PAGES_NOT_FOUND: '404' });
    expect(response.status).toBe(404);
    expect(await response.text()).toBe('missing');
  });

  it('isolates only the products that ask for it', async () => {
    expect((await get('/')).headers.has('cross-origin-embedder-policy')).toBe(false);
    expect((await get('/', { PAGES_ISOLATED: '1' })).headers.get('cross-origin-embedder-policy')).toBe('require-corp');
  });

  it('rejects writes', async () => {
    const response = await servePage(new Request('https://chess.example/', { method: 'POST' }), env, github());
    expect(response.status).toBe(405);
  });
});

it('keeps the API and sockets on the Worker', () => {
  expect(['/api/health', '/ws/game/ABCD', '/api'].every(isServerPath)).toBe(true);
  expect(['/', '/apis', '/wsx'].some(isServerPath)).toBe(false);
});
