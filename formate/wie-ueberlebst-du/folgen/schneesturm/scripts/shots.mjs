// Prüft die Shot-Liste: Längen, Lücken, Überlappungen
import fs from 'fs';
const tl=JSON.parse(fs.readFileSync('plan/timeline.json'));
globalThis.window={}; 
