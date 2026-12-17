import { copyFile } from 'node:fs/promises';
// Source-controlled brand material for the standalone GitHub Pages artifact.
await copyFile('pages/casa-sertao.png', 'dist/casa-sertao.png');
