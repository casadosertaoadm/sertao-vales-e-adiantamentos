import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { supabase } from '@/integrations/supabase/client';
import { Brand } from './brand';
import { configured } from '@/lib/vales-service';
import { z } from 'zod';
export function Login() {
 const navigate=useNavigate(); const [email,setEmail]=useState(''); const [password,setPassword]=useState(''); const [busy,setBusy]=useState(false); const [error,setError]=useState('');
 async function submit(e:React.FormEvent) { e.preventDefault(); setError(''); if(!z.email().safeParse(email.trim()).success || !password) {setError('Informe um e-mail válido e a senha.');return;} setBusy(true); try {const {error}=await supabase.auth.signInWithPassword({email:email.trim(),password}); if(error) {setError('E-mail ou senha inválidos, ou acesso indisponível.');return;} await navigate({to:'/vales',replace:true}); } catch {setError('Não foi possível entrar. Verifique sua conexão.');} finally {setBusy(false);} }
 return <main className="login-page"><form onSubmit={submit} className="login-form"><Brand className="login-brand"/>{!configured ? <p role="alert" className="notice">Configure VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY no ambiente de publicação.</p> : <><label>E-mail<input type="email" autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)} required maxLength={254} placeholder="seu@email.com"/></label><label>Senha<input type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} required maxLength={128} placeholder="Digite sua senha"/></label>{error && <p role="alert" className="form-error">{error}</p>}<button className="btn primary login-submit" disabled={busy}>{busy?'Entrando…':'Entrar'}</button></>}</form></main>;
}
