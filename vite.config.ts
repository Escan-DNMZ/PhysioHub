import { defineConfig } from 'vite';
// Relative Pfade, damit die Seite auch unter /PhysioHub/ auf GitHub Pages läuft.
export default defineConfig({ base: './', build: { target: 'es2022' } });
