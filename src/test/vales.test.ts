import { describe,it,expect } from 'vitest';
import { calculate,totals,itemSchema,filterVales,money,type Vale } from '@/lib/vales';
const produto={tipo:'produto' as const,descricao:'Arroz 5kg',quantidade:2,valor_unitario:25,desconto_percentual:10};
describe('Regras dos vales',()=>{
 it('aplica desconto percentual individual sobre quantidade vezes preço',()=>expect(calculate(produto)).toEqual({bruto:50,desconto:5,liquido:45}));
 it('recalcula o desconto quando o percentual muda',()=>expect(calculate({...produto,desconto_percentual:20})).toEqual({bruto:50,desconto:10,liquido:40}));
 it('consolida todos os itens e separa produtos de dinheiro',()=>expect(totals([produto,{...produto,tipo:'dinheiro',quantidade:1,valor_unitario:200,desconto_percentual:0}])).toEqual({bruto:250,desconto:5,liquido:245,produto:45,dinheiro:200}));
 it('arredonda os descontos para centavos por item',()=>expect(calculate({...produto,quantidade:1,valor_unitario:19.99,desconto_percentual:15})).toEqual({bruto:19.99,desconto:3,liquido:16.99}));
 it('arredonda frações de quantidade como no banco',()=>expect(calculate({...produto,quantidade:1.015,valor_unitario:1,desconto_percentual:0})).toEqual({bruto:1.02,desconto:0,liquido:1.02}));
 it('aceita desconto integral e rejeita percentual maior que 100',()=>{expect(calculate({...produto,desconto_percentual:100}).liquido).toBe(0);expect(itemSchema.safeParse({...produto,desconto_percentual:101}).success).toBe(false);});
 it('rejeita quantidade nula ou negativa e valor negativo',()=>{expect(itemSchema.safeParse({...produto,quantidade:0}).success).toBe(false);expect(itemSchema.safeParse({...produto,quantidade:-1}).success).toBe(false);expect(itemSchema.safeParse({...produto,valor_unitario:-1}).success).toBe(false);});
 it('filtra funcionário, período inclusivo e status no relatório',()=>{const v:Vale={id:'a',numero:1,funcionario_id:'b',funcionario_nome:'Ana',data:'2026-12-16',status:'pendente',observacoes:'',updated_at:'',itens:[produto]};expect(filterVales([v],{funcionario:'b',inicio:'2026-12-16',fim:'2026-12-16',status:'pendente'})).toEqual([v]);expect(filterVales([v],{status:'descontado'})).toEqual([]);});
 it('formata em reais com separadores brasileiros',()=>expect(money(1250)).toBe('R$\u00a01.250,00'));
});
