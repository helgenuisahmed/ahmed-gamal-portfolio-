const toggle=document.getElementById("langToggle");
const menu=document.getElementById("menuToggle");
const nav=document.getElementById("nav");
let language="ar";

// Resolve CMS media paths relative to the GitHub Pages project folder.
function assetUrl(path){
  if(!path) return "";
  const raw=String(path);
  const clean=raw.startsWith("/") ? raw.slice(1) : raw;
  return new URL("/ahmed-gamal-portfolio-/" + clean, window.location.origin).href;
}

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
  if(window.siteContent){renderCourses(window.siteContent);renderPlatforms(window.siteContent.platforms);renderGallery(window.siteContent.school_gallery);}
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
    window.siteContent=data;
    const photo=document.getElementById("profilePhoto");const fallback=document.getElementById("profileFallback");
    if(photo&&data.profile_photo){photo.src=assetUrl(data.profile_photo);photo.hidden=false;if(fallback)fallback.hidden=true;}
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
    renderCourses(data);renderPlatforms(data.platforms);renderGallery(data.school_gallery);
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

let activeCourseTab="attended";
let courseView="grid";
let courseYearFilter="all";
function makeEl(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;}
function openModal(title,body,image){const root=document.getElementById("modalContent");root.replaceChildren();root.append(makeEl("h3","modal-title",title),makeEl("p","modal-description",body||""));if(image){const img=makeEl("img","modal-image");img.src=image;img.alt=title;root.append(img);}const m=document.getElementById("detailModal");m.classList.add("open");m.setAttribute("aria-hidden","false");}
function closeModal(){const m=document.getElementById("detailModal");m.classList.remove("open");m.setAttribute("aria-hidden","true");}
function courseDateYear(value){
  const match=String(value||"").match(/(?:19|20)\d{2}/);
  return match?match[0]:"";
}
function renderCourses(data){
  const root=document.getElementById("courseCards");
  if(!root)return;
  root.replaceChildren();
  root.classList.toggle("table-mode",courseView==="table");
  const items=activeCourseTab==="attended"?(data.courses_attended||[]):(data.programs_delivered||[]);
  const yearSelect=document.getElementById("courseYearFilter");
  const years=[...new Set(items.map(item=>courseDateYear(item.date)).filter(Boolean))].sort((x,y)=>y.localeCompare(x));
  if(yearSelect){
    const selected=courseYearFilter;
    yearSelect.replaceChildren();
    const all=makeEl("option","",language==="ar"?"كل السنوات":"All years");
    all.value="all";
    yearSelect.append(all);
    years.forEach(year=>{
      const option=makeEl("option","",year);
      option.value=year;
      yearSelect.append(option);
    });
    yearSelect.value=years.includes(selected)?selected:"all";
    courseYearFilter=yearSelect.value;
  }
  const filtered=courseYearFilter==="all"?items:items.filter(item=>courseDateYear(item.date)===courseYearFilter);
  if(!filtered.length){
    const message=items.length
      ?(language==="ar"?"لا توجد عناصر تطابق التصفية المحددة.":"No items match the selected filter.")
      :(language==="ar"?"سيتم عرض التفاصيل هنا عند إضافتها من لوحة التحكم.":"Details will appear here once added through the dashboard.");
    root.append(makeEl("p","empty-note",message));
    return;
  }
  if(courseView==="table"){
    const wrap=makeEl("div","course-table-wrap");
    const table=makeEl("table","course-table");
    const thead=document.createElement("thead");
    const headRow=document.createElement("tr");
    const headers=language==="ar"?["اسم الدورة / البرنامج","الدور أو الجهة","عدد الساعات","التاريخ","المرفق"]:["Course / program","Role or provider","Hours","Date","Attachment"];
    headers.forEach(label=>headRow.append(makeEl("th","",label)));
    thead.append(headRow);
    table.append(thead);
    const tbody=document.createElement("tbody");
    filtered.forEach(item=>{
      const tr=document.createElement("tr");
      const name=language==="ar"?(item.name_ar||""):(item.name_en||item.name_ar||"");
      const role=language==="ar"?(item.role_ar||item.provider_ar||""):(item.role_en||item.provider_en||item.role_ar||item.provider_ar||"");
      const hours=language==="ar"?(item.hours_ar||""):(item.hours_en||item.hours_ar||"");
      [name,role,hours,item.date||""].forEach(value=>tr.append(makeEl("td","",value)));
      const td=document.createElement("td");
      if(item.attachment){
        const link=makeEl("a","attachment-link",language==="ar"?"عرض المرفق":"View");
        link.href=assetUrl(item.attachment);
        link.target="_blank";
        link.rel="noopener";
        td.append(link);
      }else td.textContent="—";
      tr.append(td);
      tbody.append(tr);
    });
    table.append(tbody);
    wrap.append(table);
    root.append(wrap);
  }else{
    filtered.forEach(item=>{
      const card=makeEl("article","initiative-card");
      card.append(
        makeEl("h3","",language==="ar"?(item.name_ar||""):(item.name_en||item.name_ar||"")),
        makeEl("p","",language==="ar"?(item.role_ar||item.provider_ar||""):(item.role_en||item.provider_en||item.role_ar||item.provider_ar||"")),
        makeEl("p","",language==="ar"?(item.hours_ar||""):(item.hours_en||item.hours_ar||"")),
        makeEl("p","",item.date||"")
      );
      if(item.attachment){
        const link=makeEl("a","attachment-link",language==="ar"?"عرض الشهادة أو المرفق":"View certificate or attachment");
        link.href=assetUrl(item.attachment);
        link.target="_blank";
        link.rel="noopener";
        card.append(link);
      }
      root.append(card);
    });
  }
}
function renderPlatforms(items){const root=document.getElementById("platformCards");if(!root)return;root.replaceChildren();(items||[]).forEach(item=>{const card=makeEl("button","platform-card");card.type="button";if(item.logo){const img=makeEl("img","platform-logo");img.src=assetUrl(item.logo);img.alt=item.name_ar;card.append(img);}else card.append(makeEl("span","platform-initial",item.name_ar.slice(0,2)));card.append(makeEl("strong","",language==="ar"?item.name_ar:item.name_en),makeEl("small","",language==="ar"?item.category_ar:item.category_en));card.addEventListener("click",()=>openModal(language==="ar"?item.name_ar:item.name_en,language==="ar"?item.description_ar:item.description_en,assetUrl(item.logo)));root.append(card);});}
function renderGallery(items){const root=document.getElementById("galleryCards");if(!root)return;root.replaceChildren();if(!items?.length){root.append(makeEl("p","empty-note",language==="ar"?"ستظهر صور المشاركات والفعاليات بعد إضافتها من لوحة التحكم.":"Activity photos will appear here after being added through the dashboard."));return;}items.forEach(item=>{const card=makeEl("article","gallery-card");const img=makeEl("img","gallery-image");img.src=assetUrl(item.image);img.alt=item.title_ar;card.append(img,makeEl("h3","",language==="ar"?item.title_ar:item.title_en),makeEl("p","",item.date||""),makeEl("p","",language==="ar"?item.description_ar:item.description_en));root.append(card);});}
document.querySelectorAll("[data-course-tab]").forEach(btn=>btn.addEventListener("click",()=>{activeCourseTab=btn.dataset.courseTab;courseYearFilter="all";document.querySelectorAll("[data-course-tab]").forEach(b=>b.classList.toggle("active",b===btn));if(window.siteContent)renderCourses(window.siteContent);}));
document.querySelectorAll("[data-course-view]").forEach(btn=>btn.addEventListener("click",()=>{courseView=btn.dataset.courseView;document.querySelectorAll("[data-course-view]").forEach(b=>b.classList.toggle("active",b===btn));if(window.siteContent)renderCourses(window.siteContent);}));
document.getElementById("courseYearFilter")?.addEventListener("change",event=>{courseYearFilter=event.target.value;if(window.siteContent)renderCourses(window.siteContent);});
document.querySelectorAll("[data-close-modal]").forEach(el=>el.addEventListener("click",closeModal));
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeModal();});
