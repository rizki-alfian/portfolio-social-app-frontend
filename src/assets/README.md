# Assets

Static UI assets — logo, icons, illustrations — that get bundled into the app at build time (`import logo from '../assets/logo.svg'`). Keep this separate from anything user-uploaded (post images, avatars): those never live in the repo, they're stored via the backend's [storage driver](https://github.com/rizki-alfian/portfolio-social-app-backend/blob/main/README.md#storage) instead.

`sapa-icon.svg` is the brand mark (used on the login page). It's an Illustrator export that wraps an embedded raster image rather than pure vector paths, so it's ~800 KB — fine for a portfolio demo, but worth re-exporting as a lean vector (or a plain PNG/WebP) before this ever matters for real load time. The blue in [`tailwind.config.ts`](../../tailwind.config.ts)'s `brand` color is an eyeballed approximation of this logo's gradient, not a pixel-exact sample — nudge the hex values there if it needs to match exactly.

A one-off file that must be served at a fixed, unhashed URL (e.g. `favicon.ico`) belongs in [`public/`](../../public) instead, referenced from `index.html` as `/favicon.ico` — that folder doesn't exist yet, add it if/when needed.
