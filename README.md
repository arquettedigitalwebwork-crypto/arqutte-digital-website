# Arquette Digital, home page (white version)

The finished page from the developer package of 30 December 2026, used as delivered. Do not redesign or reword it without approval.

Next.js 16 (App Router) with `output: "export"`: `npm run build` writes plain files to `out/`, which can be uploaded as is to Hostinger's `public_html`.

- `components/`: one file for each part of the page.
- `lib/site.js`: all behaviour (videos, film window, WhatsApp form). The WhatsApp number is set once, at the top.
- `lib/motion.js`: scroll motion (3D letter, 12 steps, break-even chart, services, client work, plan, industries). `lib/arquette-a.js` draws the 3D letter with three.js, loaded after the page.
- `lib/schema.json`: structured data. The FAQ words are in `components/Questions.tsx` too, so change both together.
- `app/globals.css`: colours and spacing are at the top.
- `public/video/film.mp4` loads only when someone presses "Watch our film".

## Going live

1. Push to the `source` branch.
2. GitHub Actions builds the site, checks it and puts the finished pages on `main` (`.github/workflows/deploy.yml`).
3. Hostinger copies `main` into `public_html`.

Never edit `main` by hand: the next deploy replaces it. To undo a bad change, revert it on `source` and push. `https://arquettedigital.com/version.txt` shows which commit is live. The earlier dark design is in the branch `old-home-dark`.

## Maya, the assistant

**Hidden for now.** To show her, set `SHOW_MAYA` to `true` in `app/page.tsx`.

She walks in from the right, greets, gives a tour of the page, answers questions and prepares a WhatsApp message for the free call. She loads after the page, uses no outside service and saves no chats.

- What she knows and the tour texts: `lib/maya.ts`. Change it when the page's words change. FAQ answers come from `lib/schema.json`.
- Window, tour and booking: `components/Maya.tsx`, `components/maya.css`. Movement: `lib/maya-actor.ts`. Voice and microphone: `lib/maya-voice.ts`.
- Her lines are recorded in `public/voice/maya/`. The file name comes from the exact words (`clip()` in `lib/maya.ts`), and `lib/maya-clips.json` lists the files. If you change a line, record it again. Until then, the visitor's browser reads it in its own voice.
- Pictures: `public/img/maya/`. To remove her, delete `<Assistant />` from `app/page.tsx`.
- Made with Microsoft Rocketbox avatars (MIT licence) and the Kokoro-82M speech model (Apache 2.0 licence). She is not a real person.

Added to the package: `next.config.ts` (static export), `app/not-found.tsx`, `public/.htaccess` (https, non-www, 404 page, caching) and font preloading in `app/layout.tsx`.

When a service page goes live, link its card in `components/Services.tsx` and add it to `app/sitemap.ts`.

```
npm install
npm run dev     # http://localhost:5210
npm run build   # out/
```
