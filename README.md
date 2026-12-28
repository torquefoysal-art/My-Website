# Foysal Studio

Foysal Islam’s independent studio portfolio, built with Next.js App Router, React, TypeScript and Three.js.

## Run locally

```sh
npm ci
npm run dev -- --hostname 127.0.0.1
```

Open the [local site](http://127.0.0.1:3000/). Run `npm run lint`, `npx tsc --noEmit` and `npm run build` to check the project. After building, `npm start` serves the production version. Set `NEXT_PUBLIC_SITE_URL` before building for a custom domain so social previews use the correct origin.

## Experience

- The silent opening follows a real-time 3D motorcycle across a sunlit terrace. The round headlamp, exposed fork, bodywork and rotating wheels in `components/scene/motorcycle.ts` are shared with the configurator. The hero uses daylight reflections from `components/scene/daylight.ts` and a side-tracking camera in `components/scene/circuit.ts`. As the motorcycle passes, the portfolio previews in `components/site/Hero.tsx` move into view. Visitors can scroll, play, pause, choose a chapter, or open a project from the final frame. A still rendering covers browsers without WebGL. Reduced motion removes the long intro.
- Three working business demos in `components/demos` use sample data. Changes stay in memory across tabs and clear on page reload. All transactions and bookings are simulated. On supported desktop browsers the demo can open full-screen. The planning link below each demo carries its use case into the inquiry form.
  - [Torque bike store](http://127.0.0.1:3000/#bike-store) lets visitors compare three models, choose pickup or home delivery, preview an order and request a test ride.
  - [Bayleaf restaurant CRM](http://127.0.0.1:3000/#restaurant-crm) manages guest notes, table reservations and seating status.
  - [Medstock pharmacy](http://127.0.0.1:3000/#pharmacy) tracks stock levels, refills and movements, and generates a receipt for each sale.
- The [gallery and index](http://127.0.0.1:3000/#designs) present twelve original concepts across web, mobile and brand design. Each has a brief and design rationale. Visitors can navigate the viewer with arrow keys or swipe. These are independent design samples. The miniatures in `components/samples` use container units so the same artwork scales into the detail viewer. The six small `public/samples/flight-*.webp` files are renders of those miniatures.
- The [3D configurator](http://127.0.0.1:3000/#garage) lets visitors compare finishes. In the [lighting shop](http://127.0.0.1:3000/#lighting), the phone and 3D table lamp share one product selection. The [services](http://127.0.0.1:3000/#services) section pairs each capability with a different form of a glass sculpture. These scenes load as visitors approach them. The process section shows how the Orlo product concept moves from a wireframe to a finished design.
- The [footer](http://127.0.0.1:3000/#footer) links to each demo and renders the studio mark as a beveled chrome and blue glass object. It responds to the pointer, stays still with reduced motion, and falls back to SVG without WebGL.
- Cormorant Garamond, Geist and Space Grotesk are served locally. The coastal terrace, lakeside interior, studio scene and several product and landscape images are generated artwork. The motorcycle, lighting models and service sculptures use procedural geometry. The Event Horizon sample uses [Webb’s Cosmic Cliffs](https://images.nasa.gov/details/carina_nebula), credited to NASA, ESA, CSA, STScI and the Webb ERO Production Team. The studio image is illustrative and does not depict Foysal.

## Inquiries

Edit the public address, profile and services in `lib/content.ts`. The optional project planner suggests a plan based on the visitor’s goals. The form opens a draft addressed to torquefoysal@gmail.com in the visitor’s mail app and provides a copyable version. The visitor reviews and sends it. Form data is not sent to the site’s server.
