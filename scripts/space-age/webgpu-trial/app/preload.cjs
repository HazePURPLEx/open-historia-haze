/*! Open Historia — what a page of the test app may ask of the app © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
const { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("trialApp", { know: () => ipcRenderer.invoke("trial-know"), open: (n) => ipcRenderer.send("trial-open", n), copy: (text) => ipcRenderer.send("trial-copy", text), keep: (text) => ipcRenderer.send("trial-keep", text), again: (free) => ipcRenderer.send("trial-again", free) });
