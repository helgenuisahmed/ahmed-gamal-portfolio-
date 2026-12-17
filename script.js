const toggle=document.getElementById("langToggle");
const menu=document.getElementById("menuToggle");
const nav=document.getElementById("nav");
let language="ar";

function setLanguage(lang){
  language=lang;
  document.documentElement.lang=lang;
  document.documentElement.dir=lang==="ar"?"rtl":"ltr";
  document.body.dir=lang==="ar"?"rtl":"ltr";
  document.querySelectorAll("[data-ar][data-en]").forEach(el=>{
    el.textContent=el.dataset[lang];
  });
  toggle.textContent=lang==="ar"?"English":"العربية";
  document.title=lang==="ar"?"أحمد جمال حسن | قائد تربوي وإداري":"Ahmed Gamal Hassan | Educational & School Leader";
}

function setBilingual(el, ar, en){
  if(!el) return;
  el.dataset.ar=ar || "";
  el.dataset.en=en || "";
  el.textContent=language==="ar"?(ar || ""):(en || "");
}

function renderInitiatives(items){
  const container=document.querySelector("#initiatives .cards");
  if(!container || !Array.isArray(items)) return;
  container.replaceChildren();
  items.forEach((item,index)=>{
    const article=document.createElement("article"); article.className="initiative-card";
    const number=document.createElement("span"); number.className="card-number"; number.textContent=String(index+1).padStart(2,"0");
    const title=document.createElement("h3"); setBilingual(title,item.title_ar,item.title_en);
    const description=document.createElement("p"); setBilingual(description,item.description_ar,item.description_en);
    const tag=document.createElement("span"); tag.className="tag"; setBilingual(tag,item.tag_ar,item.tag_en);
    article.append(number,title,description,tag); container.append(article);
  });
}

async function loadManagedContent(){
  try{
    const response=await fetch("content/site.json",{cache:"no-store"});
    if(!response.ok) throw new Error("تعذر تحميل محتوى الموقع");
    const data=await response.json();
    const hero=document.querySelector(".hero-copy");
    const heroName=hero?.querySelector("h1");
    const heroTitle=hero?.querySelector("h2");
    setBilingual(heroName,data.hero_name_ar,data.hero_name_en);
    setBilingual(heroTitle,data.hero_title_ar,data.hero_title_en);
    setBilingual(hero?.querySelector(".hero-lead"),data.hero_lead_ar,data.hero_lead_en);
    setBilingual(hero?.querySelector(".hero-text"),data.hero_text_ar,data.hero_text_en);
    setBilingual(document.querySelector(".about-text"),data.about_ar,data.about_en);
    setBilingual(document.querySelector(".award-layout > div:first-child > p:not(.eyebrow)"),data.award_ar,data.award_en);
    renderInitiatives(data.initiatives);
    const emailLink=document.querySelector('.contact-card a[href^="mailto:"]');
    if(emailLink && data.email){emailLink.href=`mailto:${data.email}`;emailLink.querySelector("b").textContent=data.email;}
    const phoneLink=document.querySelector('.contact-card a[href^="tel:"]');
    if(phoneLink && data.phone){phoneLink.href=`tel:${data.phone.replace(/[^+\d]/g,"")}`;phoneLink.querySelector("b").textContent=data.phone;}
    setLanguage(language);
  }catch(error){console.warn("CMS content unavailable; using built-in page content.",error);}
}

toggle.addEventListener("click",()=>setLanguage(language==="ar"?"en":"ar"));
menu.addEventListener("click",()=>nav.classList.toggle("open"));
nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>nav.classList.remove("open")));
loadManagedContent();
