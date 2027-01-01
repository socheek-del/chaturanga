/**
 * Builds the GitHub Pages site: one folder per product, listed in sites.json.
 *
 *   node scripts/hosting/build-pages.mjs <output-directory> [product ...]
 */
import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [out, ...only] = process.argv.slice(2);
if (!out) throw new Error('usage: build-pages.mjs <output-directory> [product ...]');
const sites = JSON.parse(readFileSync(new URL('./sites.json', import.meta.url), 'utf8'));
const selected = sites.filter(({ app }) => !only.length || only.includes(app));

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
for (const { app, host } of selected) {
  let built = `apps/${app}/web/public`;
  if (app !== 'beanroti') {
    console.log(`::group::${app}`);
    // Two products have no default address in their own setting, so every build gets its address from the list.
    const setting = `${app.replaceAll('-', '_').toUpperCase()}_SITE_URL`;
    execFileSync('npm', ['run', 'build', '-w', `apps/${app}/web`], {
      stdio: 'inherit',
      env: { ...process.env, [setting]: `https://${host}` },
    });
    console.log('::endgroup::');
    built = `apps/${app}/web/dist`;
  }
  cpSync(built, join(out, app), { recursive: true });
}

// The folders are only the source for the product addresses, so the Pages root points people there.
const links = selected.map(({ app, host }) => `<li><a href="https://${host}/">${app}</a></li>`).join('\n');
writeFileSync(
  join(out, 'index.html'),
  `<!doctype html>\n<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width">` +
    `<meta name="robots" content="noindex"><title>Chaturanga</title>\n<h1>Chaturanga</h1>\n<ul>\n${links}\n</ul>\n</html>\n`,
);
console.log(`Built ${selected.length} sites into ${out}`);
