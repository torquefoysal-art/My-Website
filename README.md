# Foysal Islam

A silent, motorcycle-themed portfolio for Foysal’s web development, mobile app, SEO, and digital business services. Built with Next.js App Router, React, TypeScript, Three.js, and React Three Fiber.

## Local preview

```sh
npm ci
npm run dev -- --hostname 127.0.0.1
```

Visit [the local site](http://127.0.0.1:3000). Use `npm run lint` and `npm run build` to check the project. After building, `npm start` serves the production version.

## Editing

- Update contact details and services in `lib/content.ts`.
- Edit business goals and recommendations in `components/site/Planner.tsx`. The planner adapts recommendations to the visitor’s goals and existing tools.
- The contact form prepares a draft addressed to torquefoysal@gmail.com using the visitor’s email app. The visitor sends it. No contact details are saved on the server.
- Set `NEXT_PUBLIC_SITE_URL` to the public site URL before building for a custom domain so social previews use the correct origin.

## Visuals

Three original generated scenes are stored as WebP files under `public/images`. The homepage supports manual controls and horizontal swipes. Three.js renders the sparks, interactive service diagrams, and rotatable 3D Garage model. The motorcycle geometry and materials are in `components/scene/motorcycle.ts`.

The site respects reduced motion and provides a static bike preview without WebGL. Fonts and visuals are served locally. There is no audio.
