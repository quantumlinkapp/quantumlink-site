const crypto = require("node:crypto");
const DATA_PATH = "quantumlink-data.json";
const API = "https://api.github.com";
function env(k){const v=process.env[k];if(!v)throw new Error(`Configuração ausente no Netlify: ${k}`);return v;}
function repo(){return {owner:env("DATA_GITHUB_OWNER"),repo:env("DATA_GITHUB_REPO"),branch:process.env.DATA_GITHUB_BRANCH||"main"};}
async function githubRead(path=DATA_PATH){const r=repo();const url=`${API}/repos/${r.owner}/${r.repo}/contents/${path}?ref=${r.branch}`;const res=await fetch(url,{headers:{Authorization:`Bearer ${env("DATA_GITHUB_TOKEN")}`,Accept:"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28"}});if(res.status===404)return {data:null,sha:null};if(!res.ok)throw new Error("Falha ao ler o armazenamento privado.");const j=await res.json();return {data:JSON.parse(Buffer.from(j.content,"base64").toString("utf8")),sha:j.sha};}
async function githubWrite(data,sha,path=DATA_PATH){const r=repo();const body={message:`Atualização QuantumLink: ${path}`,content:Buffer.from(JSON.stringify(data,null,2)).toString("base64")};if(sha){body.sha=sha;body.branch=r.branch;}const res=await fetch(`${API}/repos/${r.owner}/${r.repo}/contents/${path}`,{method:"PUT",headers:{Authorization:`Bearer ${env("DATA_GITHUB_TOKEN")}`,Accept:"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28","Content-Type":"application/json"},body:JSON.stringify(body)});if(!res.ok){const detail=await res.text();throw new Error(`GitHub recusou a gravação (HTTP ${res.status}): ${detail.slice(0,500)}`);}return res.json();}
function response(statusCode,body,headers={}){return {statusCode,headers:{"Content-Type":"application/json","Cache-Control":"no-store",...headers},body:JSON.stringify(body)};}
function parse(event){try{return JSON.parse(event.body||"{}");}catch{return {};}}
function hashPassword(password,salt){return crypto.scryptSync(password,salt,64).toString("hex");}
function verifyPassword(password,user){const actual=Buffer.from(hashPassword(password,user.salt),"hex");const expected=Buffer.from(user.passwordHash,"hex");return actual.length===expected.length&&crypto.timingSafeEqual(actual,expected);}
function sign(value){return crypto.createHmac("sha256",env("SESSION_SECRET")).update(value).digest("hex");}
function cookie(event){const raw=(event.headers.cookie||event.headers.Cookie||"").split(";").map(x=>x.trim()).find(x=>x.startsWith("ql_session="));return raw?raw.slice("ql_session=".length):"";}
function validSession(event){const value=cookie(event);const [payload,sig]=value.split(".");if(!payload||!sig)return false;const expected=sign(payload);if(!crypto.timingSafeEqual(Buffer.from(sig),Buffer.from(expected)))return false;try{const p=JSON.parse(Buffer.from(payload,"base64url").toString());return p.exp>Date.now()&&p.email===env("ADMIN_EMAIL").toLowerCase();}catch{return false;}}
function sessionCookie(email){const payload=Buffer.from(JSON.stringify({email,exp:Date.now()+8*60*60*1000})).toString("base64url");return `ql_session=${payload}.${sign(payload)}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=28800`;}
function clearCookie(){return "ql_session=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0";}
function randomToken(){return crypto.randomBytes(32).toString("hex");}
module.exports={env,githubRead,githubWrite,response,parse,hashPassword,verifyPassword,validSession,sessionCookie,clearCookie,randomToken};
