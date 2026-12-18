const defaults = {
  socials: {youtube:"",instagram:"",tiktok:"",twitch:"",discord:"",whatsapp:""},
  communityUrl: "",
  about: "O QuantumLink reúne em um só espaço nossos conteúdos, canais e pontos de encontro. Uma experiência direta, organizada e acessível para você chegar ao que procura sem complicação."
};
document.getElementById("year").textContent = new Date().getFullYear();
function validHttpUrl(value){try{const u=new URL(value);return u.protocol==="https:"||u.protocol==="http:";}catch{return false;}}
function applyContent(data){
  const content={...defaults,...(data||{}),socials:{...defaults.socials,...((data||{}).socials||{})}};
  document.querySelectorAll("[data-social]").forEach(a=>{
    const url=content.socials[a.dataset.social]||"";
    if(validHttpUrl(url)){a.href=url;a.classList.remove("is-disabled");a.setAttribute("aria-label",`Abrir ${a.dataset.social}`);}
    else {a.href="#";a.classList.add("is-disabled");a.addEventListener("click",e=>{if(a.classList.contains("is-disabled"))e.preventDefault();},{once:true});}
  });
  const community=document.querySelector("[data-community]");
  if(validHttpUrl(content.communityUrl)){community.href=content.communityUrl;community.style.opacity="1";}
  else {community.href="#";community.style.opacity=".55";community.addEventListener("click",e=>{e.preventDefault();alert("O link da comunidade será disponibilizado em breve.");},{once:true});}
  const about=document.querySelector(".about-copy"); if(about&&content.about)about.textContent=content.about;
}
fetch("/.netlify/functions/content").then(r=>r.ok?r.json():Promise.reject()).then(applyContent).catch(()=>applyContent(defaults));
