import { createFileRoute, redirect } from '@tanstack/react-router';
import { supabase } from '@/integrations/supabase/client';
import { configured } from '@/lib/vales-service';
import { Layout } from '@/components/layout';
export const Route=createFileRoute('/_authenticated')({ssr:false,beforeLoad:async()=>{if(!configured) throw redirect({to:'/auth'});const {data,error}=await supabase.auth.getUser();if(error || !data.user) throw redirect({to:'/auth'});return {user:data.user};},component:Layout});
