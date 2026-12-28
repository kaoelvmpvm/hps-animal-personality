/* Personal-only quiz: answers and scores live only in memory for this page. */
const $=id=>document.getElementById(id);
const state={view:"home",galleryReturn:"home",answers:Array(QUESTIONS.length).fill(null),q:0,result:null};
const total=QUESTIONS.length;
const assetBase="assets/characters/";
const viewTitles={home:"homeTitle",quiz:"questionText",result:"resultName",galleryView:"galleryTitle"};
const focusHeading=id=>$(id)?.focus?.({preventScroll:true});

function art(role,eager=false){
  const node=document.createElement("div");
  node.className="pet-art";
  node.style.setProperty("--pet-bg",role.color);
  const placeholder=document.createElement("div");
  placeholder.className="placeholder";
  placeholder.setAttribute("aria-hidden","true");
  placeholder.textContent=role.emoji;
  const img=document.createElement("img");
  img.alt=""; // The adjacent role name identifies this decorative illustration.
  img.width=640;img.height=640;
  img.loading=eager?"eager":"lazy";
  img.decoding="async";
  img.onload=()=>img.classList.add("loaded");
  img.onerror=()=>img.remove();
  img.src=assetBase+role.file+".png";
  node.append(placeholder,img);
  return node;
}

function displayView(id){
  document.querySelectorAll(".view").forEach(e=>e.classList.toggle("active",e.id===id));
  state.view=id;
  window.scrollTo(0,0);
  focusHeading(viewTitles[id]);
}

function openGallery(){
  if(state.view==="galleryView")return;
  state.galleryReturn=state.view;
  displayView("galleryView");
}

function loadGallery(){
  for(const role of Object.values(ROLES)){
    const card=document.createElement("article");
    card.className="mini-card";
    const title=document.createElement("h2");title.textContent=role.name;
    const tag=document.createElement("p");tag.className="mini-tag";tag.textContent=role.tag;
    const summary=document.createElement("p");summary.className="mini-summary";summary.textContent=role.summary;
    card.append(art(role),title,tag,summary);
    $("galleryCards").append(card);
  }
}

function start(){
  state.answers=Array(total).fill(null);
  state.q=0;state.result=null;
  renderQuestion();
  displayView("quiz");
}

function renderQuestion(moveFocus=false){
  const done=state.answers.filter(v=>v!==null).length;
  const review=state.q===total;
  $("progressLabel").textContent=review?"確認完成":`第 ${state.q+1} / ${total} 題`;
  $("completionLabel").textContent=`已作答 ${done} 題`;
  $("progressFill").style.width=(done/total*100)+"%";
  $("progressTrack").setAttribute("aria-valuenow",String(done));
  $("progressTrack").setAttribute("aria-valuetext",`已作答 ${done} 題，共 ${total} 題`);
  $("answerOptions").hidden=review;
  $("reviewActions").hidden=!review;
  $("prevBtn").disabled=state.q===0;
  $("quizHint").hidden=review;
  $("questionText").textContent=review?"準備好揭曉你的角色了嗎？":QUESTIONS[state.q][1];
  document.querySelectorAll(".option").forEach(button=>{
    const selected=state.answers[state.q]===Number(button.dataset.value);
    button.classList.toggle("chosen",selected);
    button.setAttribute("aria-pressed",String(selected));
  });
  if(moveFocus){window.scrollTo(0,0);focusHeading("questionText");}
}

function answer(v){
  if(state.q>=total||(v!==0&&v!==1))return;
  state.answers[state.q]=v;
  state.q++;
  renderQuestion(true);
}

function finish(){
  if(!validateAnswers(state.answers))return;
  state.result=classify(state.answers);
  showResult(state.result);
}

function showResult(result){
  const role=ROLES[result.key];
  $("resultArt").style.setProperty("--pet-bg",role.color);
  $("resultArt").replaceChildren(art(role,true));
  $("resultName").textContent=role.name;
  $("resultTag").textContent=role.tag;
  $("resultSummary").textContent=role.summary;
  $("resultChallenge").textContent=role.challenge;
  $("resultSupport").textContent=role.support;
  const root=$("profileScores");root.replaceChildren();
  for(const score of result.scores){
    const row=document.createElement("div");row.className="profile-row";
    const label=document.createElement("span");label.className="profile-label";label.textContent=DIMENSIONS.find(d=>d.id===score.id).name;
    const track=document.createElement("div");track.className="profile-track";track.setAttribute("aria-hidden","true");
    const fill=document.createElement("div");fill.className="profile-fill";fill.style.width=(score.rate*100)+"%";track.append(fill);
    const pct=document.createElement("span");pct.className="profile-pct";pct.textContent=Math.round(score.rate*100)+"%";
    row.append(label,track,pct);root.append(row);
  }
  $("profile").open=false;
  displayView("result");
}

function init(){
  for(const k of ["AB","AC","HIGH"]){
    const container=document.createElement("div");
    container.className="hero-pet";container.append(art(ROLES[k],true));
    $("heroAnimals").append(container);
  }
  loadGallery();
}

$("navGallery").onclick=openGallery;
$("galleryHome").onclick=openGallery;
$("resultGallery").onclick=openGallery;
$("galleryBack").onclick=()=>displayView(state.galleryReturn||"home");
$("startBtn").onclick=start;
document.querySelectorAll("[data-value]").forEach(button=>button.onclick=()=>answer(Number(button.dataset.value)));
$("prevBtn").onclick=()=>{if(state.q>0){state.q--;renderQuestion(true)}};
$("finishBtn").onclick=finish;
$("exitQuiz").onclick=()=>{
  if(confirm("離開探索後，本次作答會清除。確定離開？")){
    state.answers=Array(total).fill(null);state.q=0;state.result=null;displayView("home");
  }
};
$("retakeBtn").onclick=start;
init();
