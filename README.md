# Real-Time Indian Sign Language (ISL) to Text Translator — Frontend

React frontend for the Real-Time Indian Sign Language (ISL) to Text Translator web application.

## Pages

- **Home (`/`)**: Hero overview, 4-step workflow summary, key features, and quick checklist.
- **Live Translator (`/translator`)**: Two-panel workspace with live browser webcam preview (`getUserMedia`), HTML5 `<canvas>` frame capture, gloss and translated text display, Copy Text, Clear, and optional simulated preview samples.
- **How It Works (`/how-it-works`)**: Step-by-step user guide, framing tips, workspace control explanations, and camera troubleshooting.

## Project Structure

```text
frontend/
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── assets/
    ├── components/
    ├── data/
    ├── hooks/
    ├── pages/
    ├── services/
    ├── styles/
    ├── App.jsx
    └── main.jsx
```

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
