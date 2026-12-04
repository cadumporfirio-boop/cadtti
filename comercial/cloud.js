/* Supabase JS 2.119.2, bundled locally. Only a publishable key belongs here. */
(()=>{'use strict';
const client=supabase.createClient('https://ronghntorgipesxvmybz.supabase.co','sb_publishable_HDkIAZWeAt-gFZCCm33E9Q_9_rF3p7K',{auth:{storageKey:'cadentti-commercial-auth',storage:sessionStorage,persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}});
window.CommercialCloud={client,async load(){
const {data:{user},error:authError}=await client.auth.getUser();if(authError||!user)return null;
const {data:member,error:memberError}=await client.from('cadentti_commercial_members').select('role').eq('user_id',user.id).maybeSingle();if(memberError)throw memberError;if(!member)return {user,role:null};
const {data:settings,error}=await client.from('cadentti_commercial_settings').select('prices,version,updated_at').eq('id','main').single();if(error)throw error;
return {user,role:member.role,...settings};
},async save(prices,version){
const {data,error}=await client.from('cadentti_commercial_settings').update({prices,version:version+1}).eq('id','main').eq('version',version).select('prices,version,updated_at').maybeSingle();
if(error)throw error;if(!data)throw new Error('A tabela mudou ou sua permissão foi alterada. Recarregue os valores antes de salvar.');return data;
}};
})();
