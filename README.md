# Foysal Studio

Foysal Islam’s independent studio portfolio, built with Next.js App Router, React, TypeScript, Three.js and React Three Fiber.

## Run locally

```sh
npm ci
npm run dev -- --hostname 127.0.0.1
```

Open the [local site](http://127.0.0.1:3000/). Run `npm run lint`, `npx tsc --noEmit` and `npm run build` to check the project. After building, `npm start` serves the production version. Set `NEXT_PUBLIC_SITE_URL` before building for a custom domain so social previews use the correct origin.

## Experience

- The silent opening combines the real-time 3D motorcycle in `components/scene/motorcycle.ts`, animated circuit lines, light trails and wheel motion in `components/scene/circuit.ts`, and scroll-linked portfolio previews in `components/site/Hero.tsx`. Visitors can scroll, play or pause the sequence, or go directly to Work. A poster covers browsers without WebGL. Reduced motion removes the long intro.
- The gallery has twelve original concept previews across web, mobile, and brand design. These are design samples, not client engagements or live stores. The miniatures in `components/samples` use container units so the same artwork scales into the detail viewer. The six small `public/samples/flight-*.webp` files are renders of those miniatures.
- The showroom and lighting shop are interactive demos. No real order or payment takes place. The process section shows how the Orlo product concept moves from a wireframe to a finished design.
- Geist and Space Grotesk are served locally. The circuit background, illustrative studio scene, product and landscape images are generated artwork. The Event Horizon sample uses [Webb’s Cosmic Cliffs](https://images.nasa.gov/details/carina_nebula), credited to NASA, ESA, CSA, STScI and the Webb ERO Production Team. The studio image is illustrative and does not depict Foysal.

## Inquiries

Edit the public address, profile and services in `lib/content.ts`. The optional project planner suggests a plan based on the visitor’s goals. The form opens a draft addressed to torquefoysal@gmail.com in the visitor’s mail app and provides a copyable version. The visitor reviews and sends it. Form data is not sent to the site’s server.
