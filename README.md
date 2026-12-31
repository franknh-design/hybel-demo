# Hybler – demo

Klikkbar demo av en enkel bookingapp for hybler med dørkoder. Alle gjester er oppdiktet, og ingenting sendes noe sted.

Fire design deler `app.js` og `stil.css`: `index.html`, `design-2.html`, `design-3.html` (3D) og `design-4.html` (veien).

`scene-3.js` er pakket fra `kilde/scene-3.js` med [three.js](https://threejs.org) 0.188 (MIT):

    npm install three esbuild
    npx esbuild kilde/scene-3.js --bundle --minify --format=esm --legal-comments=eof --outfile=scene-3.js
