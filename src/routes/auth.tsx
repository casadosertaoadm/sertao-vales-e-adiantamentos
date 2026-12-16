import { createFileRoute } from '@tanstack/react-router';
import { Login } from '@/components/login';
export const Route=createFileRoute('/auth')({head:()=>({meta:[{title:'Entrar — Casa do Sertão'},{name:'description',content:'Acesso restrito ao controle de vales da Casa do Sertão.'},{property:'og:title',content:'Casa do Sertão'},{property:'og:description',content:'Controle interno de vales.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary'}]}),component:Login});
