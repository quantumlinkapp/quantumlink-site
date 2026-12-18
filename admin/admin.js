const $=s=>document.querySelector(s);
const panels=["#login-panel","#reset-panel","#dashboard"];
function show(id){panels.forEach(p=>$(p).classList.toggle("hidden",p!==id));}
async function api(path,body,method="POST"){const r=await fetch(`/.netlify/functions/${path}`,{method,headers:{"Content-Type":"application/json"},...(body?{body:JSON.stringify(body)}:{})});let d={};try{d=await r.json()}catch{}if(!r.ok)throw new Error(d.error||"Não foi possível concluir a solicitação.");return d;}
function msg(id,text){$(id).textContent=text;}
function fill(data){const f=$("#content-form");["youtube","instagram","tiktok","twitch","discord","whatsapp"].forEach(k=>f.elements[k].value=data.socials?.[k]||"");f.elements.communityUrl.value=data.communityUrl||"";f.elements.about.value=data.about||"";}
$("#login-form").addEventListener("submit",async e=>{e.preventDefault();msg("#login-message","Verificando acesso...");const f=new FormData(e.currentTarget);try{await api("auth",{action:"login",email:f.get("email"),password:f.get("password")});const d=await api("content",null,"GET");fill(d);show("#dashboard");}catch(err){msg("#login-message",err.message);}});
$("#show-reset").onclick=()=>show("#reset-panel");$("#back-login").onclick=()=>show("#login-panel");
$("#reset-form").addEventListener("submit",async e=>{e.preventDefault();msg("#reset-message","Enviando solicitação...");try{await api("auth",{action:"request-reset",email:new FormData(e.currentTarget).get("email")});msg("#reset-message","Se o endereço estiver cadastrado, você receberá um link de recuperação.");}catch(err){msg("#reset-message",err.message);}});
$("#logout").onclick=async()=>{try{await api("auth",{action:"logout"});}finally{show("#login-panel");}};
$("#content-form").addEventListener("submit",async e=>{e.preventDefault();msg("#save-message","Salvando...");const f=new FormData(e.currentTarget);const data={socials:{},communityUrl:f.get("communityUrl"),about:f.get("about")};["youtube","instagram","tiktok","twitch","discord","whatsapp"].forEach(k=>data.socials[k]=f.get(k));try{await api("content",data,"PUT");msg("#save-message","Alterações salvas com sucesso.");}catch(err){msg("#save-message",err.message);}});
show("#login-panel");
const params=new URLSearchParams(location.search);if(params.get("token")){const token=params.get("token");const password=prompt("Digite sua nova senha (mínimo de 12 caracteres):");if(password){api("auth",{action:"reset-password",token,password}).then(()=>alert("Senha redefinida. Faça login novamente.")).catch(e=>alert(e.message));}}
