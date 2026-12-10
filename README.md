# Real-Time Indian Sign Language (ISL) to Text Translator — Frontend

React frontend for the Real-Time Indian Sign Language (ISL) to Text Translator web application.

## Pages

- **Home (`/`)**: Hero overview, 4-step workflow summary, key features, and quick checklist.
- **Live Translator (`/translator`)**: Two-panel workspace with live browser webcam preview (`getUserMedia`), toggleable framing guide & mirror mode, HTML5 `<canvas>` frame capture with PNG download, Copy Text, Web Speech API audio playback (`Speak`), Clear, and an interactive sample builder.
- **Signing Guide (`/signing-guide`)**: Dedicated interactive character explorer with clickable body zones, draggable camera frame box with live framing feedback, and facial expression switcher.
- **How It Works (`/how-it-works`)**: Step-by-step user manual, camera framing tips, output panel guide, and camera troubleshooting.

## Getting Started

```bash
cd frontend
npm install
npm run dev
```

To create a production build:

```bash
cd frontend
npm run build
```
