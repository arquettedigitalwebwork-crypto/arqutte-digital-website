# Arquette Digital, home page

Next.js 16 (App Router) with `output: "export"`: `npm run build` writes plain HTML, CSS and a small script to `out/`. Nothing runs on the server, so `out/` can be uploaded as is to Hostinger's `public_html`.

- `content/home.ts`: all page copy, word for word from `docs/CONTENT.md`. Do not reword without approval.
- `content/schema.json`: the structured data, sent in the HTML as JSON-LD. The FAQ section renders from it, so the visible FAQs and the schema never drift apart.
- `content/projects.ts`: the hidden layout for 2 or 3 client projects with large photos. Add entries and it appears.
- `app/page.tsx`: the one page. `app/globals.css`: the design (phone first, 8px steps, 12 columns, 1240px max).
- `components/`: the parts that need the browser (menu, calculator with sliders and live chart, WhatsApp form, logo strip, bottom bar).
- `components/Logo3D.tsx`: the 3D "A" in the hero (three.js, desktop only, loads after the page). It stays on screen while the page scrolls and the camera goes through it. Its shape in `content/logo-outline.json` is traced from `public/img/a.webp`, and that image is its front face.
- `components/ServicesScene.tsx`: 64 blocks that rebuild into a new shape for each service. One arrangement per service, in the order of `content/home.ts`. Loads when the visitor gets near it.
- `components/Blocks.tsx`: the block drawings on the three starting points. `components/Peek.tsx`: the client logo that follows the mouse.
- `components/SmoothScroll.tsx`: eased wheel scrolling (lenis, desktop only) and the `.moving` class that starts the scroll effects after the first paint. Keep that delay: it protects the phone loading time.
- The other scroll effects are CSS only, at the end of `app/globals.css`. Everything switches off for people who use reduced motion, and browsers without 3D or scroll timelines show a still page.
- `public/.htaccess`: http to https, www to non-www, 404 page, cache headers.

Service names are plain text on purpose: link one only when its page is live.

```
npm install
npm run dev     # http://localhost:5210
npm run build   # out/
```
