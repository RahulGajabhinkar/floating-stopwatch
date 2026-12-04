# Floating Stopwatch (Node.js + Electron)

A compact Windows desktop stopwatch that stays above other windows.

## Requirements
- Node.js 20 or newer
- npm

## Run in development
Open a terminal in this folder and run:

```bash
npm install
npm start
```

## Build a Windows installer
```bash
npm run dist
```

The installer will be created in the `release` folder.

## Controls
- Start / Pause: start or pause the stopwatch.
- Reset: return to zero.
- Pin: toggle always-on-top mode.
- Minimize: send the window to the taskbar.
- Close: exit the application.
- Drag the title bar to move the floating window.
