# Ebee landing page

The landing page for Ebee, a Sri Lankan retailer of kitchenware, appliances, furniture, tools and everyday home goods.

Ebee is operated by Kismet Plus (Private) Limited, company no. PV 79205.

## What's on the page

| Section | What it does |
| --- | --- |
| Hero | Headline, shop button, and what is recorded at delivery. |
| Products | Eight shop products with category tabs. Prices are read from the shop when the page opens. |
| Shop online | Two screens of buy.ebee.lk and a link to it. |
| How it works | Pick, Confirm, Deliver, Pay. |
| Trust, on record | What Ebee records and who delivers. |
| Agents | Benefits, and an application form that posts to the Ebee backend. |
| Showroom, Contact | Photos of the Vavuniya shop, phone, email, address and map. |
| Quick answers | Common questions. |
| Footer | Operating company and a link to its certificate of incorporation. |

## Built with

- [Next.js 16](https://nextjs.org) (App Router), React 19, TypeScript
- Plain CSS in `src/app/globals.css`

## Run it

Needs Node.js 20.9 or later.

```bash
npm install
```

```bash
npm run dev
```

Then open http://localhost:3000.

Before pushing:

```bash
npm run lint
```

```bash
npm run build
```

## Backend

The page calls two backend addresses on its own domain:

- `GET /api/products/{id}` for each product's current price. If it can't be read, the card says "See price".
- `POST /api/agent-applications` when someone sends the agent form.

During `npm run dev`, Next.js forwards `/api/*` to `BACKEND_URL`, or `http://localhost:8085` if it isn't set.

## Deploy

`npm run build` writes the whole site as plain files to `out/`. It is served at `ebee.lk` by the nginx in [Ebee_Core](https://github.com/tharshan2001/Ebee_Core), which also passes `/api` to the backend. The cutover and copy steps are in that repository's `DEPLOYMENT.md`.

Keep `public/sw.js`: it clears the admin app's old offline copy from browsers that used `ebee.lk` before.

The canonical link, sitemap and sharing tags assume `https://ebee.lk`. Change `src/app/layout.tsx`, `public/robots.txt` and `public/sitemap.xml` if the page lives elsewhere.

## Where to change things

| To change | Edit |
| --- | --- |
| Page wording | `src/data/content.json` (section headings are in each component) |
| Products shown | `src/data/site.ts`, with a photo at `public/products/<shop product id>.webp` |
| Colours and layout | `src/app/globals.css` |

Only confirmed facts go in `content.json`. Anything not there is not shown.

## Design rules

Three colours, with white and a paler grey (`#F1F3F5`) as surfaces:

| Colour | Hex | Used for |
| --- | --- | --- |
| Light grey | `#E0E3E8` | Header, hero and trust sections |
| Charcoal | `#1E2329` | Text, the online shop section, footer |
| Yellow | `#FDC101` | Buttons, step numbers, ticks |

Use real product and shop photos. Never show an invented price, order or delivery.
