const crypto=require("node:crypto");
const {env,githubRead,githubWrite,response,parse,hashPassword,verifyPassword,sessionCookie,clearCookie,randomToken}=require("./_shared");
exports.handler=async(event)=>{
 if(event.httpMethod!=="POST")return response(405,{error:"Método não permitido."});
 try{
  const b=parse(event);const action=b.action;const {data:user,sha}=await githubRead();
  if(action==="login"){
   const email=String(b.email||"").trim().toLowerCase(),password=String(b.password||"");
   if(!user){const adminEmail=env("ADMIN_EMAIL").toLowerCase(),initial=env("INITIAL_ADMIN_PASSWORD");if(email!==adminEmail||password!==initial)return response(401,{error:"E-mail ou senha inválidos."});if(password.length<12)return response(400,{error:"A senha inicial precisa ter pelo menos 12 caracteres."});const salt=crypto.randomBytes(16).toString("hex");await githubWrite({email:adminEmail,salt,passwordHash:hashPassword(password,salt),reset:null},sha);return response(200,{ok:true},{ "Set-Cookie":sessionCookie(email)});}
   if(email!==user.email||!verifyPassword(password,user))return response(401,{error:"E-mail ou senha inválidos."});
   return response(200,{ok:true},{ "Set-Cookie":sessionCookie(email)});
  }
  if(action==="logout")return response(200,{ok:true},{ "Set-Cookie":clearCookie()});
  if(action==="request-reset"){
   const email=String(b.email||"").trim().toLowerCase();
   if(user&&email===user.email){
    const token=randomToken(),tokenHash=crypto.createHash("sha256").update(token).digest("hex");
    user.reset={tokenHash,expires:Date.now()+30*60*1000};await githubWrite(user,sha);
    const origin=process.env.URL||process.env.DEPLOY_PRIME_URL;if(!origin)throw new Error("URL do site não configurada.");
    const link=`${origin}/admin/?token=${token}`;
    const mail=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:`Bearer ${env("RESEND_API_KEY")}`,"Content-Type":"application/json"},body:JSON.stringify({from:env("RESET_FROM_EMAIL"),to:[user.email],subject:"Recuperação de senha — QuantumLink",html:`<p>Recebemos uma solicitação para redefinir sua senha do QuantumLink.</p><p><a href="${link}">Criar nova senha</a></p><p>O link expira em 30 minutos e só pode ser usado uma vez.</p><p>Se você não solicitou, ignore esta mensagem.</p>`})});
    if(!mail.ok)throw new Error("Não foi possível enviar o e-mail de recuperação. Confira a configuração do serviço de e-mail.");
   }
   return response(200,{ok:true});
  }
  if(action==="reset-password"){
   const token=String(b.token||""),password=String(b.password||"");if(!user||!user.reset||password.length<12)return response(400,{error:"Solicitação inválida ou senha muito curta."});
   const hash=crypto.createHash("sha256").update(token).digest("hex");if(user.reset.expires<Date.now()||hash!==user.reset.tokenHash)return response(400,{error:"Link inválido ou expirado."});
   const salt=crypto.randomBytes(16).toString("hex");user.salt=salt;user.passwordHash=hashPassword(password,salt);user.reset=null;await githubWrite(user,sha);return response(200,{ok:true});
  }
  return response(400,{error:"Ação inválida."});
 }catch(e){return response(500,{error:e.message||"Erro interno."});}
};
