# Foysal Studio

Foysal Islam’s independent web development portfolio. Built with Next.js App Router, React, TypeScript, Three.js and React Three Fiber.

## Local preview

```sh
npm ci
npm run dev -- --hostname 127.0.0.1
```

Visit [the local site](http://127.0.0.1:3000). Run `npm run lint` and `npm run build` to check the project. After building, `npm start` serves the production version. Set `NEXT_PUBLIC_SITE_URL` before building for a custom domain so social previews point to the correct origin.

## Portfolio

- The homepage artwork in `components/scene/orbit.ts` is an interactive parametric sculpture with custom studio reflections. Visitors can drag it or scroll to change its orientation.
- The first demo uses `components/scene/motorcycle.ts` for the model and `components/scene/studio.ts` for the reversible scrolling shot, independent wheels, paint options, camera and lighting.
- The second demo is a simulated mobile shop in `components/site/CommerceDemo.tsx`. It illustrates product selection and bag management without charging a card or placing an order.
- Both demos are self-contained examples. They do not claim client engagements or sales results.
- Geist and Instrument Serif are hosted locally. The artwork and bike have static fallbacks, motion respects the system preference, and the site has no audio.

## Inquiries

Edit the public address, profile and services in `lib/content.ts`. The optional project planner in `components/site/Planner.tsx` suggests a plan based on the visitor’s goals and existing products. The contact form opens a draft in the visitor’s mail application addressed to torquefoysal@gmail.com. Visitors review and send the draft themselves. Form data is not stored or transmitted to the site’s server.
