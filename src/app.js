/* Personal-only quiz: answers and scores live only in memory for this page. */
const $=id=>document.getElementById(id);
const state={view:"home",galleryReturn:"home",answers:Array(20).fill(null),q:0,result:null};
const assetBase="assets/characters/";
function art(role,showText=true){
 const node=document.createElement("div");node.className="pet-art";node.style.setProperty("--pet-bg",role.color);
 const placeholder=document.createElement("div");placeholder.className="placeholder";placeholder.setAttribute("aria-hidden","true");placeholder.textContent=role.emoji;
 if(showText){const span=document.createElement("span");span.textContent="角色圖片預留";placeholder.append(span)}
 const img=document.createElement("img");img.alt=role.name;img.loading="lazy";img.onload=()=>img.classList.add("loaded");img.onerror=()=>img.remove();img.src=assetBase+role.file+".png";
 node.append(placeholder,img);return node;
}
function displayView(id){document.querySelectorAll(".view").forEach(e=>e.classList.toggle("active",e.id===id));state.view=id;window.scrollTo(0,0)}
function openGallery(){state.galleryReturn=state.view;displayView("galleryView")}
function loadGallery(){for(const role of Object.values(ROLES)){const c=document.createElement("article");c.className="card mini-card";const h=document.createElement("h3");h.textContent=role.name;const p=document.createElement("p");p.textContent=role.tag;const desc=document.createElement("p");desc.textContent=role.summary;c.append(art(role),h,p,desc);$("galleryCards").append(c)}}
function start(){state.answers=Array(20).fill(null);state.q=0;state.result=null;renderQuestion();displayView("quiz")}
function renderQuestion(){
 const done=state.answers.filter(v=>v!==null).length;
 $("progressLabel").textContent=state.q===20?"確認完成":`第 ${state.q+1} / 20 題`;
 $("completionLabel").textContent=`已作答 ${done} 題`;$("progressFill").style.width=(done/20*100)+"%";
 $("answerOptions").hidden=state.q===20;$("answerOptions").style.display=state.q===20?"none":"grid";$("reviewActions").hidden=state.q!==20;
 $("prevBtn").disabled=state.q===0;$("quizHint").textContent=state.q===20?"可返回修改":"依實際經驗選擇";
 $("questionText").textContent=state.q===20?"準備好揭曉你的角色了嗎？":QUESTIONS[state.q][1];
 document.querySelectorAll(".option").forEach(b=>{const selected=state.answers[state.q]===Number(b.dataset.value);b.classList.toggle("chosen",selected);b.setAttribute("aria-pressed",String(selected))});
}
function answer(v){if(state.q>=20||(v!==0&&v!==1))return;state.answers[state.q]=v;state.q++;renderQuestion()}
function finish(){if(!validateAnswers(state.answers))return;state.result=classify(state.answers);showResult(state.result)}
function showResult(result){
 const r=ROLES[result.key];$("resultArt").replaceChildren(art(r));$("resultName").textContent=r.name;$("resultTag").textContent=r.tag;$("resultSummary").textContent=r.summary;$("resultSupport").textContent=r.support;
 const root=$("profileScores");root.replaceChildren();
 for(const s of result.scores){
  const row=document.createElement("div");row.className="profile-row";const label=document.createElement("span");label.className="profile-label";label.textContent=DIMENSIONS.find(d=>d.id===s.id).name;
  const track=document.createElement("div");track.className="profile-track";const fill=document.createElement("div");fill.className="profile-fill"+(s.rate>=.6?" high":"");fill.style.width=(s.rate*100)+"%";track.append(fill);
  const pct=document.createElement("span");pct.className="profile-pct";pct.textContent=Math.round(s.rate*100)+"%";row.append(label,track,pct);root.append(row);
 }
 $("profile").open=false;displayView("result");
}
function init(){for(const k of ["AB","AC","DE","HIGH"]){const c=document.createElement("div");c.className="hero-pet";c.append(art(ROLES[k],false));$("heroAnimals").append(c)}loadGallery()}
$("navGallery").onclick=openGallery;$("galleryHome").onclick=openGallery;$("resultGallery").onclick=openGallery;$("galleryBack").onclick=()=>displayView(state.galleryReturn||"home");
$("startBtn").onclick=start;document.querySelectorAll("[data-value]").forEach(b=>b.onclick=()=>answer(Number(b.dataset.value)));$("prevBtn").onclick=()=>{if(state.q>0){state.q--;renderQuestion()}};$("finishBtn").onclick=finish;
$("exitQuiz").onclick=()=>{if(confirm("離開後，本次作答將不會保存。確定離開？")){state.answers=Array(20).fill(null);state.result=null;displayView("home")}};
$("retakeBtn").onclick=start;
init();
