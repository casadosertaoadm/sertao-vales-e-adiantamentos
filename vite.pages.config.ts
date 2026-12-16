import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { resolve } from 'node:path';
export default defineConfig(({mode})=>{
 const env=loadEnv(mode,process.cwd(),'VITE_');
 const url=process.env['VITE_SUPABASE_URL']??env['VITE_SUPABASE_URL']??'';
 // GitHub's explicitly supplied secret takes precedence over Cloud's public local key.
 const key=process.env['VITE_SUPABASE_ANON_KEY']??env['VITE_SUPABASE_ANON_KEY']??env['VITE_SUPABASE_PUBLISHABLE_KEY']??'';
 return {root:'pages',base:'./',publicDir:resolve('public'),plugins:[react(),tailwindcss()],resolve:{alias:{'@':resolve('src')}},define:{'import.meta.env.VITE_STATIC_BUILD':'true','import.meta.env.VITE_SUPABASE_URL':JSON.stringify(url),'import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY':JSON.stringify(key)},build:{outDir:resolve('dist'),emptyOutDir:true}};
});
