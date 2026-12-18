const {githubRead,githubWrite,response,parse,validSession}=require("./_shared");
const CONTENT_PATH="quantumlink-content.json";
const defaults={socials:{youtube:"",instagram:"",tiktok:"",twitch:"",discord:"",whatsapp:""},communityUrl:"",about:"O QuantumLink reúne em um só espaço nossos conteúdos, canais e pontos de encontro."};
exports.handler=async(event)=>{
 try{
  if(event.httpMethod==="GET"){
   const {data}=await githubRead(CONTENT_PATH);return response(200,data||defaults,{"Access-Control-Allow-Origin":"https://quantumlinkapp.github.io","Vary":"Origin"});
  }
  if(event.httpMethod==="PUT"){
   if(!validSession(event))return response(401,{error:"Acesso não autorizado."});
   const b=parse(event);const safeUrl=v=>{try{const u=new URL(String(v||""));return ["https:","http:"].includes(u.protocol)?u.href:"";}catch{return "";}};const socials={};
   for(const k of ["youtube","instagram","tiktok","twitch","discord","whatsapp"])socials[k]=safeUrl(b.socials?.[k]);
   const about=String(b.about||"").slice(0,1200);const content={socials,communityUrl:safeUrl(b.communityUrl),about};
   const {sha}=await githubRead(CONTENT_PATH);await githubWrite(content,sha,CONTENT_PATH);return response(200,{ok:true});
  }
  return response(405,{error:"Método não permitido."});
 }catch(e){return response(500,{error:e.message||"Erro interno."});}
};
