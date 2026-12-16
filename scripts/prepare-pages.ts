import { readFile, writeFile } from 'node:fs/promises';
const asset=JSON.parse(await readFile('src/assets/casa-sertao.png.asset.json','utf8')) as {url:string};
const origin=process.env['LOVABLE_ASSET_ORIGIN'] || 'https://id-preview--26570f23-44e4-493a-949a-210671623f78.lovable.app';
const response=await fetch(new URL(asset.url,origin));
if(!response.ok)throw new Error('Não foi possível obter a logo para publicação.');
const bytes=new Uint8Array(await response.arrayBuffer());
if(bytes[0]!==137 || bytes[1]!==80)throw new Error('A logo não retornou uma imagem PNG válida.');
await writeFile('dist/casa-sertao.png',bytes);
