# PRISM

**84 handcrafted WebGL experiences. Zero shader libraries. Infinite spectrum.**

PRISM is an open-source creative engineering platform showcasing 84 fully original WebGL experiences, GLSL fragment shaders, Three.js scenes, and Canvas 2D generative art. Every shader is written from scratch — no shader libraries, no copy-paste, no shortcuts.

## Overview

PRISM spans eight categories of creative coding:

- **Fluid & Flow** — Plasma vortices, Navier-Stokes fluids, aurora bands, oil slick iridescence
- **Geometric & Math** — Hyperbolic tilings, Julia sets, Voronoi drift, Hopf fibrations
- **Space & Cosmos** — Neutron stars, wormhole flythroughs, galaxy formation, nebula raymarching
- **Organic & Biology** — Reaction-diffusion, mycelium growth, DNA helices, bioluminescence
- **Data & Network** — Force graphs, neural meshes, data waterfalls, git history visualization
- **Retro & Glitch** — CRT simulation, VHS artifacts, datamosh, synthwave grids
- **Physics Simulations** — Cloth wind, pendulum chaos, sand simulation, smoke voxels
- **Three.js Experiences** — Mirror halls, liquid glass orbs, procedural cities, Mandelbulb fractals

## Demo

Run the development server and explore the full gallery at `http://localhost:3000`.

## Getting Started

```bash
# Clone the repository
git clone <repo-url> prism
cd prism

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
npm start
```

## Shader Catalog

All 84 shaders live in `/public/shaders/` as standalone HTML files. Each shader:

- Runs independently in a sandboxed iframe
- Responds to palette changes via `postMessage`
- Smoothly interpolates colors over 800ms using per-frame hex lerp
- Requires zero external dependencies
- Uses raw WebGL2, Canvas 2D, or custom 3D rendering

## Brand Color Sync API

PRISM's signature feature: paste any website URL and the entire gallery transforms to match that site's color palette.

```
GET /api/palette?url=https://example.com
```

Returns:
```json
{
  "colors": ["#hex1", "#hex2", "#hex3", "#hex4", "#hex5"],
  "source": "https://example.com"
}
```

The API extracts colors from:
- Open Graph images
- First `<img>` tags
- CSS custom properties in inline styles

## Adding a Shader

1. Create a new HTML file in `/public/shaders/your-shader.html`
2. Follow the standard template (palette messaging, lerp, resize handling)
3. Add an entry to `/src/data/shaders.ts` with metadata
4. The shader will automatically appear in the gallery

### Shader Template

Every shader includes:
- A `PALETTE` object with 5 default neon colors
- `lerpColor()` for smooth per-frame color transitions
- `postMessage` listener for palette sync
- `requestAnimationFrame` render loop
- Responsive canvas sizing

## Tech Stack

| Technology | Purpose |
|---|---|
| Next.js 14 (App Router) | Framework & routing |
| TypeScript | Type safety |
| Tailwind CSS | Styling |
| Three.js r160+ | 3D rendering concepts |
| Raw WebGL2 | GPU-accelerated shaders |
| GLSL ES 3.0 | Shader language |
| GSAP 3 | Animations |
| Framer Motion | Page transitions |
| node-vibrant | Server-side palette extraction |
| Zustand | Global color state management |
| @tanstack/react-virtual | Virtual scrolling |

## Design

- Dark glass-morphism aesthetic
- Neon-spectrum color language: electric violet, plasma cyan, magenta, acid lime, neon coral
- Typography: Space Grotesk (display), JetBrains Mono (code), Inter (body)
- Dark mode only — background always near-black (#050508)

## License

MIT License. Use any shader in your own projects.
