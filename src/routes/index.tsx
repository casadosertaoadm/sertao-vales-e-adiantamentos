import { createFileRoute, redirect } from '@tanstack/react-router';
import { Login } from '@/components/login';
import { supabase } from '@/integrations/supabase/client';
import { configured } from '@/lib/vales-service';
export const Route=createFileRoute('/')({ssr:false,beforeLoad:async()=>{if(configured){const {data}=await supabase.auth.getUser(); if(data.user) throw redirect({to:'/vales'});}},head:()=>({meta:[{title:'Casa do Sertão — Controle de Vales e Adiantamentos'},{name:'description',content:'Controle interno de vales e adiantamentos.'},{property:'og:title',content:'Casa do Sertão'},{property:'og:description',content:'Controle interno de vales e adiantamentos.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary'}]}),component:Login});
