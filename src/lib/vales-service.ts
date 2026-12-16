import { queryOptions } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { itemSchema, type Vale, type Funcionario, type Item, type Filters } from './vales';
import { z } from 'zod';
export const configured = !!import.meta.env['VITE_SUPABASE_URL'] && !!import.meta.env['VITE_SUPABASE_PUBLISHABLE_KEY'];
export async function loadData(): Promise<{vales:Vale[]; funcionarios:Funcionario[]}> {
 const funcionarios: Funcionario[]=[]; let offset=0;
 for (;;) { const {data,error}=await supabase.from('funcionarios').select('id,nome').order('id').range(offset,offset+199); if(error) throw error; if(!data?.length) break; funcionarios.push(...data); offset+=data.length; }
 const vales: Vale[]=[]; offset=0;
 for (;;) { const {data,error}=await supabase.from('vales').select('id,numero,funcionario_id,data,status,observacoes,updated_at,funcionarios(nome),itens_vale(tipo,descricao,quantidade,valor_unitario,desconto_percentual,ordem)').order('data',{ascending:false}).order('id').range(offset,offset+99); if(error) throw error; if(!data?.length) break; vales.push(...data.map(v=>({...v,funcionario_nome:v.funcionarios?.nome ?? '',itens:v.itens_vale.sort((a,b)=>a.ordem-b.ordem).map(i=>({tipo:i.tipo as Item['tipo'],descricao:i.descricao,quantidade:Number(i.quantidade),valor_unitario:Number(i.valor_unitario),desconto_percentual:Number(i.desconto_percentual)}))}))); offset+=data.length; }
 return {vales,funcionarios:funcionarios.sort((a,b)=>a.nome.localeCompare(b.nome,'pt-BR'))};
}
export const reportOptions = () => queryOptions({queryKey:['controle','relatorio'],queryFn:loadData,staleTime:30000});
export async function loadFuncionarios() {
 const rows: (Funcionario & {vales:number;pendente:number})[]=[]; let offset=0;
 for (;;) {const {data,error}=await supabase.from('funcionarios_resumo').select('*').order('nome').order('id').range(offset,offset+199);if(error)throw error;if(!data?.length)break;rows.push(...data.map(f=>({id:f.id!,nome:f.nome!,vales:Number(f.vales),pendente:Number(f.pendente)})));offset+=data.length;}
 return rows;
}
export const funcionariosOptions=()=>queryOptions({queryKey:['controle','funcionarios'],queryFn:loadFuncionarios,staleTime:30000});
const summarySchema=z.object({count:z.number(),bruto:z.number(),desconto:z.number(),liquido:z.number(),produto:z.number(),dinheiro:z.number(),pendente:z.number(),pendentes:z.number()});
export const dataOptions = (f:Filters={}) => queryOptions({queryKey:['controle','vales',f],queryFn:async()=>{
 const funcionario=z.uuid().safeParse(f.funcionario).success?f.funcionario:null;
 const inicio=z.iso.date().safeParse(f.inicio).success?f.inicio:null;
 const fim=z.iso.date().safeParse(f.fim).success?f.fim:null;
 const status=['pendente','descontado'].includes(f.status??'')?f.status:null;
 const [funcionarios,result]=await Promise.all([loadFuncionarios(),supabase.rpc('resumo_vales',{p_funcionario:funcionario!,p_inicio:inicio!,p_fim:fim!,p_status:status!})]);if(result.error)throw result.error;
 const summary=summarySchema.parse(result.data);const pages=Math.max(1,Math.ceil(summary.count/10));const page=Math.min(pages,Math.max(1,Math.floor(f.page??1)));const vales:Vale[]=[];let offset=(page-1)*10;
 while(vales.length<10){let q=supabase.from('vales').select('id,numero,funcionario_id,data,status,observacoes,updated_at,funcionarios(nome),itens_vale(tipo,descricao,quantidade,valor_unitario,desconto_percentual,ordem)').order('data',{ascending:false}).order('id');if(funcionario)q=q.eq('funcionario_id',funcionario);if(inicio)q=q.gte('data',inicio);if(fim)q=q.lte('data',fim);if(status)q=q.eq('status',status);const {data,error}=await q.range(offset,offset+9-vales.length);if(error)throw error;if(!data?.length)break;vales.push(...data.map(v=>({...v,funcionario_nome:v.funcionarios?.nome??'',itens:v.itens_vale.sort((a,b)=>a.ordem-b.ordem).map(i=>({tipo:i.tipo as Item['tipo'],descricao:i.descricao,quantidade:Number(i.quantidade),valor_unitario:Number(i.valor_unitario),desconto_percentual:Number(i.desconto_percentual)}))})));offset+=data.length;}
 return {vales,funcionarios,summary,page,pages};},staleTime:30000});
const saveSchema=z.object({id:z.string().uuid().nullable(),funcionario_id:z.string().uuid().nullable(),nome:z.string().trim().max(120),data:z.iso.date(),status:z.enum(['pendente','descontado']),observacoes:z.string().max(1000),itens:z.array(itemSchema).min(1).max(100),updated_at:z.string().nullable()}).refine(d=>!!d.funcionario_id || d.nome.length>=2,'Informe o funcionário.');
export type SaveInput=z.infer<typeof saveSchema>;
export async function saveVale(input:SaveInput) { const d=saveSchema.parse(input); const {data,error}=await supabase.rpc('salvar_vale',{p_id:d.id!,p_funcionario_id:d.funcionario_id!,p_nome:d.nome,p_data:d.data,p_status:d.status,p_observacoes:d.observacoes,p_itens:d.itens,p_updated_at:d.updated_at!}); if(error) throw error; return data; }
export async function deleteVale(id:string) { z.uuid().parse(id); const {error}=await supabase.from('vales').delete().eq('id',id); if(error) throw error; }
export async function saveFuncionario(input:{id?:string;nome:string}) { const nome=z.string().trim().min(2).max(120).parse(input.nome); const result=input.id ? await supabase.from('funcionarios').update({nome}).eq('id',z.uuid().parse(input.id)) : await supabase.from('funcionarios').insert({nome}); if(result.error) throw result.error; }
export async function deleteFuncionario(id:string) { const {error}=await supabase.from('funcionarios').delete().eq('id',z.uuid().parse(id)); if(error) throw error; }
export const errorMessage=(e:unknown) => { const msg=e instanceof Error ? e.message : typeof e==='object' && e && 'message' in e ? String(e.message) : ''; if(msg.includes('duplicate')) return 'Já existe um funcionário com esse nome.'; if(msg.includes('foreign key')) return 'Este funcionário possui vales e não pode ser excluído.'; if(msg.includes('outro usuário')) return msg; return 'Não foi possível concluir. Confira os campos e a conexão e tente novamente.'; };
