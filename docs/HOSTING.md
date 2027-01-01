# Hosting

Owner decision, 2027-01-01: everything in this repository runs on GitHub and Cloudflare. Nothing runs on Melon.

| Part | Where | How it is published |
| --- | --- | --- |
| Static files of every product | GitHub Pages, one folder per product | `.github/workflows/pages.yml`, on a push to `main` |
| Product address, `/api`, `/ws`, online rooms | One Cloudflare Worker per product | `npm run deploy:worker -- <product>` |

GitHub allows one Pages site per repository, so the builds share a site and each product's Worker puts its own
folder on the product's own address. Pages, saved progress and online play therefore stay on one origin.
The Worker also adds what Pages cannot: app-page fallback, cache rules and Makruk's cross-origin isolation.

`scripts/hosting/sites.json` lists the live products and their addresses.

## Change a live product

- **Web files:** push to `main`. No Worker deploy is needed.
- **Worker or rules the server checks:** push to `main`, then run `npm run deploy:worker -- <product>`.

`--dry-run` bundles without publishing. `--preview` publishes on workers.dev only.

## Publish a new product

1. Add it to `scripts/hosting/sites.json` and push. Wait for the Pages run.
2. Run `npm run deploy:worker -- <product>`. Cloudflare creates the address and its certificate.
3. Check the page, `/api/health`, and an online room with two seats.
4. Add it to the demo table in the root `README.md` and to `apps/beanroti/web/public/apps.json`.

## Storage

Each Worker keeps its rooms in its own Durable Objects. Chess, Janggi, Makruk, Shogi, Sittuyin and Xiangqi
archive finished games in their own D1 databases. The Cloudflare free plan allows ten D1 databases per account
and they are in use, so the other products archive finished games in a Durable Object of their own
(`packages/server-kit/src/GameArchive.ts`), created from the same SQL migrations.

Each Worker has its own `AUTH_SECRET`. The deploy script creates one the first time and keeps it afterwards.

## Limits

Every page file goes through a Worker, so it counts towards the free plan's daily Worker requests, shared by
every Worker in the account. If that limit is reached, the sites stop answering until the next day (UTC).
