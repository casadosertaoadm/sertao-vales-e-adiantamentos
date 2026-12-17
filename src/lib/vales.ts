import { z } from 'zod';
export const money = (v: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v);
export const dateLabel = (v: string) => new Date(`${v}T12:00:00`).toLocaleDateString('pt-BR');
export const today = () => new Date().toLocaleDateString('sv-SE');
export const itemSchema = z.object({ tipo: z.enum(['produto','dinheiro']), descricao: z.string().trim().min(1,'Informe a descrição.').max(200), quantidade: z.number().positive().max(10000).multipleOf(0.001), valor_unitario: z.number().min(0).max(1000000).multipleOf(0.01), desconto_percentual: z.number().min(0).max(100).multipleOf(0.01) });
export type Item = z.infer<typeof itemSchema>;
export type Funcionario = { id: string; nome: string };
export type Vale = { id: string; numero: number; funcionario_id: string; funcionario_nome: string; data: string; status: string; observacoes: string; updated_at: string; itens: Item[]; };
export const cents = (v: number) => Math.round((v + Number.EPSILON) * 100);
export function calculate(item: Item) {
 const quantidade = BigInt(Math.round(item.quantidade * 1000));
 const unitario = BigInt(cents(item.valor_unitario));
 const percentual = BigInt(Math.round(item.desconto_percentual * 100));
 const bruto = (quantidade * unitario + 500n) / 1000n;
 const desconto = (bruto * percentual + 5000n) / 10000n;
 return { bruto: Number(bruto) / 100, desconto: Number(desconto) / 100, liquido: Number(bruto - desconto) / 100 };
}
export function totals(items: Item[]) { const r = items.reduce((a,i) => { const c=calculate(i); a.bruto+=cents(c.bruto); a.desconto+=cents(c.desconto); a.liquido+=cents(c.liquido); a[i.tipo]+=cents(c.liquido); return a; },{bruto:0,desconto:0,liquido:0,produto:0,dinheiro:0}); return Object.fromEntries(Object.entries(r).map(([k,v])=>[k,v/100])) as typeof r; }
export const searchSchema = z.object({ funcionario: z.string().optional(), inicio: z.string().optional(), fim: z.string().optional(), status: z.string().optional(), page: z.number().optional() });
export type Filters = z.infer<typeof searchSchema>;
export function filterVales(vales: Vale[], f: Filters) { return vales.filter(v => (!f.funcionario || v.funcionario_id === f.funcionario) && (!f.inicio || v.data >= f.inicio) && (!f.fim || v.data <= f.fim) && (!f.status || v.status === f.status)); }
export const blankItem = (): Item => ({tipo:'produto',descricao:'',quantidade:1,valor_unitario:0,desconto_percentual:0});
