# Accenture Edge × Google Business Group — The Greater Than Machine

A 66-second, 1,000 Hz 3D WebGL mechanical Rube Goldberg chain reaction telling the visual story of **Accenture Edge** and the **Accenture Google Business Group**, built with zero build step (pure HTML, CSS, and ES Modules + Three.js).

## Project Structure

```text
accenture-edge-goldberg/
├── index.html          # App shell, telemetry HUD, stage navigator & intro curtain
├── styles.css          # Accenture RAD / Accenture Edge dark-mode styling
├── js/
│   ├── main.js         # 1,000 Hz fixed-timestep loop, Keynote Loop & 60fps WebM export
│   ├── physics.js      # Deterministic 7-act physics simulation & stage timing
│   ├── scene.js        # Three.js PBR, 4× MSAA HalfFloat, Reflector floor & 2K signage
│   └── camera.js       # Second-order critically damped Director Camera & Free Orbit
└── README.md
```

## Run Locally

Because the app uses ES Modules (`type="module"`), serve the folder over any local HTTP server:

```bash
python3 -m http.server 8765
```

Then open **http://localhost:8765/** in Chrome, Edge, Safari, or Firefox.

### URL Query Parameters
- `?autoplay=1` — Skip the intro curtain and start immediately.
- `?kiosk=1` — Unattended booth / keynote mode (hides HUD, enables seamless fade-to-black looping, auto-starts).
- `?stage=0` through `?stage=6` — Jump directly to any of the 7 Acts.

### Controls & Shortcuts
- `Space` — Play / Pause
- `R` — Restart from Step 0
- `H` — Toggle HUD & cinema letterbox bars
- `L` — Toggle seamless Keynote Loop mode
- `C` — Cycle Camera (`DIRECTOR` / `FREE ORBIT` / `OVERVIEW`)
- `1`–`7` — Jump directly to Acts 01–07
- **RECORD** — Captures a borderless clean-feed 60fps `.webm` video straight to your browser Downloads.

## Deploy to a Website

This is a **100% static site** with no build step required (`npm run build` is not needed). All internal asset links use relative paths (`./styles.css`, `./js/main.js`), so it deploys cleanly at either a root domain or a subdirectory.

### Option 1: Vercel
- Drag the `accenture-edge-goldberg` folder or connect a Git repo on [vercel.com/new](https://vercel.com/new) (Framework Preset: **Other**, Build Command: *empty*, Output Directory: `.`).
- Or via CLI: `npx vercel --prod` inside the folder.

### Option 2: Cloudflare Pages / Netlify Drop
- **Cloudflare Pages**: Upload the folder (or `accenture-edge-goldberg.zip`) via **Workers & Pages → Create → Pages → Direct Upload**.
- **Netlify Drop**: Drag the `accenture-edge-goldberg` folder directly onto [app.netlify.com/drop](https://app.netlify.com/drop).

### Option 3: GitHub Pages
1. Push the folder contents to a GitHub repository.
2. Go to **Settings → Pages → Deploy from a branch** (`main`, `/ (root)`).

### Option 4: Google Cloud Storage / Cloud Run
- Upload all files to a public Cloud Storage static website bucket behind Cloud CDN, or serve with a minimal `nginx:alpine` container copying the folder into `/usr/share/nginx/html`.

> **Note on External CDNs**: `index.html` loads Three.js (`v0.170.0`) from `cdn.jsdelivr.net` and fonts (`Inter`, `Instrument Serif`, `JetBrains Mono`) from `fonts.googleapis.com`. If deploying behind a strict corporate firewall without public CDN access, vendor `three.module.js` and its `addons/` files into a local `vendor/three/` directory and update the `<script type="importmap">` paths in `index.html`.
