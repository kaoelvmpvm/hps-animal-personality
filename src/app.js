const $=id=>document.getElementById(id);
const remote=typeof google!=="undefined"&&!!google.script?.run;
const state={view:"home",galleryReturn:"home",answers:Array(20).fill(null),q:0,room:"",admin:null,stats:null,rankAll:false,busy:false,updating:false,timer:null};
const mem={};const store={get(k){try{return localStorage.getItem(k)??mem[k]??null}catch{return mem[k]??null}},set(k,v){mem[k]=v;try{localStorage.setItem(k,v)}catch{}}};
function getJSON(k,f){try{return JSON.parse(store.get(k))??f}catch{return f}}
const assetBase=remote?"https://raw.githubusercontent.com/kaoelvmpvm/hps-animal-personality/main/assets/characters/":"assets/characters/";
function art(role,showText=true){
 const node=document.createElement("div");node.className="pet-art";node.style.setProperty("--pet-bg",role.color);
 const placeholder=document.createElement("div");placeholder.className="placeholder";placeholder.setAttribute("aria-hidden","true");placeholder.textContent=role.emoji;
 if(showText){const span=document.createElement("span");span.textContent="角色圖片預留";placeholder.append(span)}
 const img=document.createElement("img");img.alt=role.name;img.loading="lazy";img.onload=()=>img.classList.add("loaded");img.onerror=()=>img.remove();img.src=assetBase+role.file+".png";
 node.append(placeholder,img);return node;
}
function displayView(id){if(state.view==="dashboard"&&id!=="dashboard"){clearInterval(state.timer);state.timer=null}document.querySelectorAll(".view").forEach(e=>e.classList.toggle("active",e.id===id));state.view=id;window.scrollTo(0,0);}
function openGallery(){state.galleryReturn=state.view;displayView("galleryView")}
function loadGallery(){for(const role of Object.values(ROLES)){const c=document.createElement("article");c.className="card mini-card";const h=document.createElement("h3");h.textContent=role.name;const p=document.createElement("p");p.textContent=role.tag;const desc=document.createElement("p");desc.textContent=role.summary;c.append(art(role),h,p,desc);$("galleryCards").append(c)}}
function normalizeRoom(v){return String(v||"").toUpperCase().trim()}
function localRooms(){return getJSON("hps_rooms_v1",{})}
function saveRooms(r){store.set("hps_rooms_v1",JSON.stringify(r))}
function randomId(){if(globalThis.crypto?.randomUUID)return crypto.randomUUID().replaceAll("-","");return Date.now().toString(36)+Math.random().toString(36).slice(2)+Math.random().toString(36).slice(2)}
function getDemoRoom(){const r=localRooms();if(!r.DEMO){r.DEMO={key:"local-demo",open:true,answers:{}};saveRooms(r)}return "DEMO"}
function localCall(name,...args){
 const rooms=localRooms();
 if(name==="createRoom"){
  let code;do{code=randomId().slice(0,6).toUpperCase()}while(rooms[code]);
  const secret=randomId();rooms[code]={key:secret,open:true,answers:{}};saveRooms(rooms);
  return {code,secret,url:location.href.split(/[?#]/)[0]};
 }
 const code=normalizeRoom(args[0]),room=rooms[code];if(!room)throw Error("找不到活動；本機模式僅支援同一瀏覽器的測試。");
 if(name==="roomInfo")return {code,open:room.open};
 if(name==="submitAnswers"){
  const id=String(args[1]),a=args[2];if(!validateAnswers(a))throw Error("請完成20題");
  if(room.answers[id])return {key:classify(room.answers[id]).key,repeated:true};
  if(!room.open)throw Error("活動已停止收件");
  room.answers[id]=a;saveRooms(rooms);return {key:classify(a).key,repeated:false};
 }
 if(args[1]!==room.key)throw Error("活動代碼或管理金鑰不正確");
 if(name==="setRoomOpen"){room.open=!!args[2];saveRooms(rooms);}
 if(name==="getStats"||name==="setRoomOpen")return {...summarize(Object.values(room.answers)),open:room.open,code,url:location.href.split(/[?#]/)[0]};
 throw Error("不支援的操作");
}
function call(name,...args){if(!remote)return Promise.resolve().then(()=>localCall(name,...args));return new Promise((res,rej)=>{google.script.run.withSuccessHandler(res).withFailureHandler(e=>rej(Error(e?.message||"伺服器連線失敗")))[name](...args)})}
function timeOut(p,ms=35000){return Promise.race([p,new Promise((_,reject)=>setTimeout(()=>reject(Error("連線逾時，請稍後重試；重送不會重複計票。")),ms))])}
function setRoom(code){state.room=normalizeRoom(code);$("roomInput").value=state.room}
function parseParams(params){const room=normalizeRoom(params.room);if(room)setRoom(room);if(params.mode==="admin")openAdmin();}
function init(){
 $("modeBadge").textContent=remote?"線上同步":"本機測試";
 $("localNotice").hidden=remote;$("adminLocalHint").hidden=remote;$("pinField").hidden=!remote;
 if(!remote){$("roomInput").placeholder="可留空進行本機測試";parseParams(Object.fromEntries(new URLSearchParams(location.search)))}else{google.script.url.getLocation(loc=>parseParams(loc.parameter||{}))}
 for(const k of ["AB","AC","DE","HIGH"]){const c=document.createElement("div");c.className="hero-pet";c.append(art(ROLES[k],false));$("heroAnimals").append(c)}
 loadGallery();
 const saved=getJSON("hps_admin_v1",null);if(saved){$("adminCode").value=saved.code;$("adminSecret").value=saved.secret}
}
async function start(){
 if(state.busy)return;state.busy=true;$("startBtn").disabled=true;$("homeError").textContent="";
 try{
  let code=normalizeRoom($("roomInput").value);if(!code&&!remote)code=getDemoRoom();
  if(!code)throw Error("請輸入講師提供的活動代碼");
  const info=await timeOut(call("roomInfo",code));if(!info.open)throw Error("這場活動已停止收件");
  setRoom(code);const cached=getJSON("hps_result_"+code,null);
  if(cached&&ROLES[cached.key]){showResult(cached.key,true);return}
  state.answers=Array(20).fill(null);state.q=0;renderQuestion();displayView("quiz");
 }catch(e){$("homeError").textContent=e.message}finally{state.busy=false;$("startBtn").disabled=false}
}
function renderQuestion(){
 const done=state.answers.filter(v=>v!==null).length;
 $("progressLabel").textContent=state.q===20?"確認完成":`第 ${state.q+1} / 20 題`;
 $("completionLabel").textContent=`已作答 ${done} 題`;$("progressFill").style.width=(done/20*100)+"%";
 $("answerOptions").hidden=state.q===20;$("answerOptions").style.display=state.q===20?"none":"grid";$("reviewActions").hidden=state.q!==20;
 $("prevBtn").disabled=state.q===0;$("quizHint").textContent=state.q===20?"可返回修改":"依實際經驗選擇";
 $("questionText").textContent=state.q===20?"準備好揭曉你的角色了嗎？":QUESTIONS[state.q][1];
 document.querySelectorAll(".option").forEach(b=>{const selected=state.answers[state.q]===Number(b.dataset.value);b.classList.toggle("chosen",selected);b.setAttribute("aria-pressed",String(selected))})
}
function answer(v){if(state.q>=20||state.busy)return;state.answers[state.q]=v;state.q++;renderQuestion()}
async function finish(){
 if(state.busy||!validateAnswers(state.answers))return;state.busy=true;$("finishBtn").disabled=true;$("submitError").textContent="";
 try{
  const idKey="hps_participant_"+state.room;let id=store.get(idKey);if(!id){id=randomId();store.set(idKey,id)}
  const result=await timeOut(call("submitAnswers",state.room,id,state.answers));
  if(!ROLES[result.key])throw Error("回傳的角色不明，請重試");
  store.set("hps_result_"+state.room,JSON.stringify({key:result.key}));showResult(result.key,result.repeated)
 }catch(e){$("submitError").textContent=e.message}finally{state.busy=false;$("finishBtn").disabled=false}
}
function showResult(key,repeated){
 const r=ROLES[key];$("resultArt").replaceChildren(art(r));$("resultName").textContent=r.name;$("resultTag").textContent=r.tag;$("resultSummary").textContent=r.summary;$("resultSupport").textContent=r.support;
 $("resultStatus").textContent=repeated?"已完成作答 · 不會重複計票":remote?"已送出匿名作答":"已記錄於本機測試";displayView("result");
}
function openAdmin(){displayView("adminLogin");$("adminError").textContent=""}
async function createRoom(){
 if(state.busy)return;state.busy=true;$("createRoomBtn").disabled=true;$("adminError").textContent="";
 try{const data=await timeOut(call("createRoom",$("setupPin").value));state.admin={code:data.code,secret:data.secret,url:data.url};store.set("hps_admin_v1",JSON.stringify(state.admin));$("setupPin").value="";await openDashboard()}catch(e){$("adminError").textContent=e.message}finally{state.busy=false;$("createRoomBtn").disabled=false}
}
async function resumeRoom(){
 if(state.busy)return;state.busy=true;$("resumeRoomBtn").disabled=true;$("adminError").textContent="";
 try{const code=normalizeRoom($("adminCode").value),secret=$("adminSecret").value.trim();if(!code||!secret)throw Error("請輸入活動代碼及管理金鑰");
 const s=await timeOut(call("getStats",code,secret));state.admin={code,secret,url:s.url};store.set("hps_admin_v1",JSON.stringify(state.admin));await openDashboard(s)
 }catch(e){$("adminError").textContent=e.message}finally{state.busy=false;$("resumeRoomBtn").disabled=false}
}
function makeLink(){return state.admin.url.split(/[?#]/)[0]+"?room="+encodeURIComponent(state.admin.code)}
function drawQR(url){try{const qr=new QRCode(0,QRErrorCorrectLevel.M);qr.addData(url);qr.make();const n=qr.getModuleCount(),s=6,m=4,cv=$("qrCanvas");cv.width=cv.height=(n+2*m)*s;const ctx=cv.getContext("2d");ctx.fillStyle="#fff";ctx.fillRect(0,0,cv.width,cv.height);ctx.fillStyle="#18382e";for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(qr.isDark(r,c))ctx.fillRect((c+m)*s,(r+m)*s,s,s);$("qrError").textContent=remote?"":"本機 QR 僅供測試，跨裝置請使用正式部署網址。"}catch(e){$("qrError").textContent="QR Code 產生失敗，請複製作答連結。"}}
async function openDashboard(initial){
 $("displayRoom").textContent=state.admin.code;$("shareLink").textContent=makeLink();drawQR(makeLink());
 state.rankAll=false;$("rankToggle").textContent="顯示全部20題";state.stats=initial||{...summarize([]),open:true};renderStats();displayView("dashboard");
 if(initial){state.stats=initial;renderStats()}else await refresh();
 if(state.timer)clearInterval(state.timer);state.timer=setInterval(()=>{if(state.view==="dashboard"&&!document.hidden)refresh()},6000);
}
async function refresh(){
 if(state.updating||!state.admin)return;state.updating=true;
 try{state.stats=await timeOut(call("getStats",state.admin.code,state.admin.secret));if(state.view==="dashboard")renderStats();$("dashError").textContent=""}
 catch(e){$("dashError").textContent="更新失敗："+e.message}finally{state.updating=false}
}
function bar(rate){const t=document.createElement("div");t.className="bar-track";const f=document.createElement("div");f.className="bar-fill";f.style.width=(Math.max(0,Math.min(1,rate))*100)+"%";t.append(f);return t}
function pct(v){return Math.round(v*100)+"%"}
function renderStats(){
 const s=state.stats;$("totalCount").textContent=s.n;$("roomStatus").textContent=s.open?"收件中":"已停止收件";$("toggleRoomBtn").textContent=s.open?"停止收件":"重新開放";$("lastUpdate").textContent="最近更新 "+new Date().toLocaleTimeString("zh-TW",{hour:"2-digit",minute:"2-digit",second:"2-digit"});$("dimensionStats").replaceChildren();
 for(const d of s.dimensions){const row=document.createElement("div");row.className="dim-row";const name=document.createElement("span");name.textContent=DIMENSIONS.find(x=>x.id===d.id).name;const p=document.createElement("span");p.className="pct";p.textContent=s.n?pct(d.rate):"—";row.append(name,bar(d.rate),p);$("dimensionStats").append(row)}
 $("roleStats").replaceChildren();
 Object.keys(ROLES).sort((a,b)=>s.roles[b]-s.roles[a]).forEach(k=>{const role=ROLES[k],row=document.createElement("div");row.className="role-stat";const text=document.createElement("div"),name=document.createElement("strong"),n=document.createElement("small");name.textContent=role.name;n.textContent=s.roles[k]+" 人"+(s.n?" · "+pct(s.roles[k]/s.n):"");text.append(name,n);row.append(art(role,false),text);$("roleStats").append(row)});
 renderRank();
}
function renderRank(){if(!state.stats)return;const s=state.stats,root=$("questionStats");root.replaceChildren();const sorted=QUESTIONS.map((q,i)=>({q:q[1],i,rate:s.n?s.yes[i]/s.n:0,count:s.yes[i]})).sort((a,b)=>b.rate-a.rate||a.i-b.i);
 for(const [idx,item] of sorted.slice(0,state.rankAll?20:10).entries()){const row=document.createElement("div");row.className="rank-row";const rank=document.createElement("span");rank.className="num";rank.textContent=String(idx+1).padStart(2,"0");const text=document.createElement("div");text.className="rank-text";text.textContent=item.q;text.append(bar(item.rate));const p=document.createElement("span");p.className="pct";p.textContent=s.n?pct(item.rate)+" · "+item.count+"人":"—";row.append(rank,text,p);root.append(row)}}
async function toggleRoom(){if(!state.stats||state.busy)return;state.busy=true;$("toggleRoomBtn").disabled=true;try{state.stats=await timeOut(call("setRoomOpen",state.admin.code,state.admin.secret,!state.stats.open));renderStats();$("dashError").textContent=""}catch(e){$("dashError").textContent=e.message}finally{state.busy=false;$("toggleRoomBtn").disabled=false}}
async function copy(text,message){try{await navigator.clipboard.writeText(text)}catch{const el=document.createElement("textarea");el.value=text;document.body.append(el);el.select();const ok=document.execCommand("copy");el.remove();if(!ok){window.prompt("請手動複製",text);return}}$("qrError").textContent=message}
function csv(){if(!state.stats)return;const s=state.stats;const rows=[["類型","項目","認同／人數","比率","有效作答數"],...QUESTIONS.map((q,i)=>["題目",q[1],s.yes[i],s.n?pct(s.yes[i]/s.n):"",s.n]),...s.dimensions.map(d=>["面向",DIMENSIONS.find(x=>x.id===d.id).name,"",s.n?pct(d.rate):"",s.n]),...Object.entries(ROLES).map(([k,r])=>["角色",r.name,s.roles[k],s.n?pct(s.roles[k]/s.n):"",s.n])];const data="\uFEFF"+rows.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(",")).join("\r\n");const url=URL.createObjectURL(new Blob([data],{type:"text/csv;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download="健促動物圖鑑-"+state.admin.code+".csv";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
$("navGallery").onclick=openGallery;$("galleryHome").onclick=openGallery;$("resultGallery").onclick=openGallery;$("galleryBack").onclick=()=>{if(state.galleryReturn==="dashboard"&&state.admin)openDashboard(state.stats);else displayView(state.galleryReturn||"home")};
$("navAdmin").onclick=openAdmin;$("adminBack").onclick=()=>displayView("home");$("dashBack").onclick=openAdmin;
$("startBtn").onclick=start;$("roomInput").addEventListener("keydown",e=>{if(e.key==="Enter")start()});document.querySelectorAll("[data-value]").forEach(b=>b.onclick=()=>answer(Number(b.dataset.value)));$("prevBtn").onclick=()=>{if(state.q>0){state.q--;renderQuestion()}};$("finishBtn").onclick=finish;
$("exitQuiz").onclick=()=>{if(!state.busy&&confirm("離開後，本次未送出的作答將不會保存。確定離開？"))displayView("home")};$("resultHome").onclick=()=>displayView("home");
$("createRoomBtn").onclick=createRoom;$("resumeRoomBtn").onclick=resumeRoom;$("refreshBtn").onclick=refresh;$("toggleRoomBtn").onclick=toggleRoom;$("copyLinkBtn").onclick=()=>copy(makeLink(),"已複製作答連結");$("copySecretBtn").onclick=()=>copy(state.admin.code+"\n"+state.admin.secret,"已複製活動代碼與管理金鑰，請妥善保存。");$("rankToggle").onclick=()=>{state.rankAll=!state.rankAll;$("rankToggle").textContent=state.rankAll?"僅顯示前10題":"顯示全部20題";renderRank()};$("csvBtn").onclick=csv;
init();
