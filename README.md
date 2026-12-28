# Ebee landing page

The landing page for Ebee, a Sri Lankan retailer of kitchenware, appliances, furniture, tools and everyday home goods.

Ebee is operated by Kismet Plus (Private) Limited, company no. PV 79205.

## What's on the page

| Section | What it does |
| --- | --- |
| Hero | Six products as 3D models. Hovering one enlarges it and shows its name. |
| What we sell | Four category strips with full-bleed product photos. |
| Shop online | Two screens of buy.ebee.lk and a link to it. |
| How we work | Pick, Confirm, Deliver, Pay. The section pins and scrolling plays each step, on phones and laptops. |
| Who we are, Why Ebee | Company facts. |
| Agent portal | What agents can do in their app. The sign-in link returns when the portal is live. |
| Become an agent | Application form that posts to the Ebee backend. |
| Showroom, Contact | Photos of the Vavuniya shop, phone, email, address, map and common questions. |
| Footer | Operating company and a link to its certificate of incorporation. |

## Built with

- [Next.js 16](https://nextjs.org) (App Router), React 19, TypeScript
- Three.js for the hero models
- GSAP ScrollTrigger and Lenis for scrolling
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

## Agent form and backend

The form posts to `/api/agent-applications` on the same address as the page. During `npm run dev`, Next.js forwards `/api/*` to `BACKEND_URL`, or `http://localhost:8085` if it isn't set. The page itself works without a backend; only sending the form needs it.

## Deploy

`npm run build` writes the whole site as plain files to `out/`. It is served at `ebee.lk` by the nginx in [Ebee_Core](https://github.com/tharshan2001/Ebee_Core), which also passes `/api` to the backend. The cutover and copy steps are in that repository's `DEPLOYMENT.md`.

Keep `public/sw.js`: it clears the admin app's old offline copy from browsers that used `ebee.lk` before.

Before going live:

- Replace the sample contact details and answers in `src/data/content.json`, and delete `contact_sample`.
- The canonical link, sitemap and sharing tags assume `https://ebee.lk`. Change `src/app/layout.tsx`, `public/robots.txt` and `public/sitemap.xml` if the page lives elsewhere.

## Where to change things

| To change | Edit |
| --- | --- |
| Page wording | `src/data/content.json` |
| Products shown | `src/data/picks.json` and `src/data/site.ts` |
| Product photos | `public/products/` |
| Colours and layout | `src/app/globals.css` |
| 3D models | `src/components/models.ts` |
| Hero scene (camera, lights, positions) | `src/components/Showroom3D.tsx` |
| Pinned steps | `src/components/Steps.tsx` |
| Delivery animation | `src/components/DeliveryScene.tsx` |

Only confirmed facts go in `content.json`. Anything not there is not shown.

## Design rules

Three colours only, with white as a lighter card surface:

| Colour | Hex | Share | Used for |
| --- | --- | --- | --- |
| Light grey | `#E0E3E8` | about 60% | Page and light sections |
| Charcoal | `#1E2329` | about 30% | Text, dark sections, footer |
| Yellow | `#FDC101` | about 10% | Buttons, step numbers, highlights |

Visitors who turn on reduced motion get a still hero and the four steps as a plain list.

## Using real 3D models

The hero models are built in code. To replace one with a real model:

1. Export it as a compressed `.glb`, for example `npx gltfpack -i in.glb -o public/models/pump.glb -cc -tc`.
2. Add its key to the `GLB` list in `src/components/models.ts`.

Keys: `washer`, `fridge`, `tv`, `cookware`, `pump`, `drill`. The scene fits and centres the model itself.
