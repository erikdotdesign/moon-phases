# Moon Phases — Figma Plugin  

Animated and still **3D renders of all moon phases** — right inside Figma.  
Export realistic moon visuals with full control over **phase, lighting, and layers**.  

![cover](moon-phases-cover.png) 

## Features  

- **Phase Controls**  
  - Granular **phase offset slider** for precise control  
  - **Animation speed slider** to play through lunar cycles  
  - **Libration toggle** for realistic moon tilt  

- **Layer Controls**  
  - **Starry / transparent background** toggle  
  - **Elevation toggle** for crater depth detail  
  - **Bloom toggle** for a glowing moon effect  

- **Quick Phase Buttons**  
  - 8 preset buttons for common phases  
  - **"Today" button** to instantly view the current moon phase  

- **Export Options**  
  - **1200×1200 still PNG** snapshots  
  - **Looped WEBM exports** (up to 60s)  
  - **Smart resizing** — match export size to your Figma selection  

- **Figma Native**  
  - Supports **light and dark themes**  
  - Smooth integration into your design workflow  

## Getting Started  

1. Install the plugin from the [Figma Community](#)  
2. Open **Plugins → moon-phases** in your Figma file  
3. Adjust settings, view phases, and export assets  

## Example Use Cases  

- UI/UX mockups with realistic moon visuals  
- Educational diagrams of lunar phases  
- Motion design with looping phase animations  
- Creative artwork and astronomy-inspired graphics  

## Development  

Clone this repo and run locally:  

```bash
git clone https://github.com/erikdotdesign/moon-phases.git
cd moon-phases
npm install
npm run dev
Load the manifest.json into Figma → Plugins → Development → Import plugin from manifest…
```

This plugin is built with:  
- [Three.js](https://threejs.org/) for 3D rendering  
- [Figma Plugin API](https://www.figma.com/plugin-docs/)  
- React + TypeScript  
- NASA Moon Kit

## License 

MIT