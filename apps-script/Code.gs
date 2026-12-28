/* 健促動物圖鑑：共用題目、角色及判定規則（前端與後端共用） */
const DIMENSIONS = [
 {id:"A",name:"專業知識",long:"專業背景與知識門檻"},
 {id:"B",name:"校情洞察",long:"校情分析與需求辨識"},
 {id:"C",name:"策略創造",long:"策略形成與活動規劃"},
 {id:"D",name:"行政效能",long:"行政負擔與工作效率"},
 {id:"E",name:"組織協作",long:"組織合作與經驗傳承"}
];
const QUESTIONS = [
 ["A","我知道健康促進學校的推動原則，但不容易將這些原則轉化為具體做法。"],
 ["A","面對健康促進學校的各項專業術語，我有時不容易掌握其真正的意涵。"],
 ["A","我希望有專業人員可以在規劃健促工作時，適時提供諮詢與建議。"],
 ["B","進行校情分析時，我不容易完整掌握不同群體的健康需求。"],
 ["B","即使取得學生健康檢查或相關調查資料，我仍不容易將數據轉化為具體的推動方向。"],
 ["B","進行 SWOT 分析時，我有時只是完成表格，並未真正運用分析結果形成策略。"],
 ["B","面對學校的多項健康問題，我不容易判斷哪些問題應該優先處理。"],
 ["B","我比較容易找出學校的問題，卻不容易發掘學校既有的優勢與發展契機。"],
 ["C","每年規劃健促活動時，我經常缺乏新的想法。"],
 ["C","即使知道其他學校具有成功的推動經驗，我仍不容易將其轉化為適合自己學校的做法。"],
 ["C","我有時會先決定要辦什麼活動，再回頭思考活動可以對應哪些健康問題。"],
 ["D","我需要同時處理多項校內業務，能夠專注於健康促進工作的時間有限。"],
 ["D","我花在撰寫計畫及成果報告上的時間，有時比思考如何改善學生健康的時間還多。"],
 ["D","健促工作所需要的資料分散在不同文件或網站，整理起來相當耗時。"],
 ["D","每次遇到新的健康促進任務，我經常需要重新搜尋資料、建立工作方向。"],
 ["D","我有時為了在期限內完成行政要求，不得不縮減深入思考健促策略的時間。"],
 ["E","健康促進是全校性的工作，但實際上許多工作仍集中在少數承辦人身上。"],
 ["E","在推動健康促進工作時，我不容易有效運用家長及社區的資源。"],
 ["E","接任健促業務時，即使有前任留下的計畫書，我仍不容易理解當初的規劃思路。"],
 ["E","健促工作的推動品質容易受到承辦人員更替的影響。"]
];
const ROLES = {
 AB:{file:"owl",emoji:"🦉",name:"博學貓頭鷹",tag:"知識探索",color:"#dce8f4",summary:"你正在尋找足夠的專業知識與校情線索，讓推動方向更有依據。",support:"從議題知識庫與五群體 SWOT 開始，逐步釐清問題與需求。"},
 AC:{file:"fox",emoji:"🦊",name:"百變狐狸",tag:"創意轉化",color:"#ffe5d7",summary:"你希望將專業知識變成新鮮且適合學校的推動點子。",support:"以議題知識、績優案例與校本條件重新組合策略。"},
 AD:{file:"beaver",emoji:"🦫",name:"築壩海狸",tag:"務實建設",color:"#e8ead6",summary:"你一邊補充專業知識，一邊處理密集的行政工作。",support:"運用結構化流程、知識庫與提問鷹架減少重複查找。"},
 AE:{file:"penguin",emoji:"🐧",name:"獨行企鵝",tag:"尋求支持",color:"#e0eef3",summary:"面對不熟悉的任務，你期待專業諮詢與更多可以同行的夥伴。",support:"先釐清議題與需求，再盤點行政、教師、家庭及社區資源。"},
 BC:{file:"falcon",emoji:"🦅",name:"偵察獵鷹",tag:"洞察方向",color:"#e6ece3",summary:"你想更精準地掌握問題，並找到真正回應需求的行動方案。",support:"把校情分析、問題辨識與優勢契機轉化為有依據的策略。"},
 BD:{file:"squirrel",emoji:"🐿️",name:"囤寶松鼠",tag:"資訊整理",color:"#fff0d9",summary:"大量資料和行政任務同時出現，你需要更有效率地整理與運用資訊。",support:"透過逐步分析將數據、需求、指標和方案串成決策脈絡。"},
 BE:{file:"wolf",emoji:"🐺",name:"領航灰狼",tag:"團隊凝聚",color:"#e3e4ee",summary:"你需要掌握不同群體的需求，也希望凝聚團隊一起推進。",support:"透過五群體 SWOT 辨識學校的優勢、合作機會與資源。"},
 CD:{file:"bee",emoji:"🐝",name:"勤勞工蜂",tag:"高效產出",color:"#fff1cf",summary:"你希望活動更有創意與價值，卻經常被例行行政事務占據時間。",support:"運用績優案例素材、活動盤點與提案架構，保留時間給專業決策。"},
 CE:{file:"spider",emoji:"🕷️",name:"織夢蜘蛛",tag:"資源串聯",color:"#efe4f6",summary:"你希望發展更好的方案，並把分散的人力與資源連結起來。",support:"從優勢與契機出發，連結課程、家庭、社區與各處室形成行動。"},
 DE:{file:"camel",emoji:"🐪",name:"負重駱駝",tag:"責任承擔",color:"#f7e7d3",summary:"你承擔著多重行政責任，但健促工作並不應該只是少數人的任務。",support:"以結構化工作流程盤點分工，將決策脈絡保留給團隊及下一任承辦人。"},
 LOW:{file:"kingfisher",emoji:"🐦",name:"自在翠鳥",tag:"從容推進",color:"#dceee6",summary:"目前問卷反映的困擾相對較少，你可以從現有基礎持續精進。",support:"透過精進區評讀成果，保留有效策略並掌握下一步的改進機會。"},
 MIX:{file:"chameleon",emoji:"🦎",name:"光譜變色龍",tag:"多元適應",color:"#e8efd7",summary:"你的支持需求呈現多元或並列的輪廓，未必適合只用兩個面向描述。",support:"依眼前最重要的任務，選擇示範區、實作區或精進區。"},
 HIGH:{file:"elephant",emoji:"🐘",name:"堅毅大象",tag:"全面支持",color:"#e1ece4",summary:"你同時面對多種工作挑戰；這不是能力不足，而是需要更全面的支持。",support:"先選擇一項最迫切的任務開始，善用 AI 輔助並尋求組織協作。"}
};
function validateAnswers(a){return Array.isArray(a)&&a.length===20&&a.every(x=>x===0||x===1)}
function classify(answers){
 if(!validateAnswers(answers))throw new Error("請完成全部20題");
 const scores=DIMENSIONS.map(d=>{
  const v=QUESTIONS.reduce((acc,q,i)=>q[0]===d.id?[acc[0]+answers[i],acc[1]+1]:acc,[0,0]);
  return {id:d.id,yes:v[0],n:v[1],rate:v[0]/v[1]};
 });
 const ranked=scores.slice().sort((a,b)=>b.rate-a.rate||a.id.localeCompare(b.id));
 const eq=(a,b)=>Math.abs(a-b)<1e-9;
 let key;
 if(scores.every(s=>s.rate<=.2+1e-9))key="LOW";
 else if(scores.filter(s=>s.rate>=.6-1e-9).length>=4)key="HIGH";
 else if(ranked[0].rate-ranked[4].rate<=.2+1e-9||eq(ranked[1].rate,ranked[2].rate))key="MIX";
 else key=[ranked[0].id,ranked[1].id].sort().join("");
 return {key,scores};
}
function summarize(records){
 records=records.filter(validateAnswers);const n=records.length,yes=Array(20).fill(0),roles=Object.fromEntries(Object.keys(ROLES).map(k=>[k,0]));
 for(const a of records){if(!validateAnswers(a))continue; a.forEach((v,i)=>yes[i]+=v);roles[classify(a).key]++}
 const dimensions=DIMENSIONS.map(d=>{
  const ids=QUESTIONS.map((q,i)=>q[0]===d.id?i:-1).filter(i=>i>=0);
  return {id:d.id,rate:n?ids.reduce((s,i)=>s+yes[i],0)/(n*ids.length):0};
 });
 return {n,yes,roles,dimensions};
}

/* Google Apps Script: private helpers end in underscore. Execute setup() manually once from a bound Sheet. */
const ROOM_SHEET_="HPS活動";
const ANSWER_SHEET_="HPS匿名作答";
function setup(){
 const prop=PropertiesService.getScriptProperties();
 if(!prop.getProperty("HPS_SHEET_ID")){
  const ss=SpreadsheetApp.getActiveSpreadsheet();if(!ss)throw new Error("請從 Google 試算表的擴充功能開啟 Apps Script 執行 setup");
  prop.setProperty("HPS_SHEET_ID",ss.getId());
  const rooms=ss.getSheetByName(ROOM_SHEET_)||ss.insertSheet(ROOM_SHEET_);
  if(!rooms.getLastRow())rooms.appendRow(["活動代碼","管理金鑰雜湊","收件中","建立時間"]);
  const answers=ss.getSheetByName(ANSWER_SHEET_)||ss.insertSheet(ANSWER_SHEET_);
  if(!answers.getLastRow())answers.appendRow(["活動代碼","匿名裝置識別碼","答案01–20","送出時間"]);
  rooms.setFrozenRows(1);answers.setFrozenRows(1);
 }
 let pin=prop.getProperty("HPS_SETUP_PIN");
 if(!pin){pin=Utilities.getUuid().replace(/-/g,"").slice(0,12);prop.setProperty("HPS_SETUP_PIN",pin)}
 // PIN is never returned to the public web client.
 console.log("建立活動 PIN："+pin);
}
function doGet(){return HtmlService.createHtmlOutputFromFile("Index").setTitle("健促動物圖鑑").addMetaTag("viewport","width=device-width, initial-scale=1")}
function ss_(){const id=PropertiesService.getScriptProperties().getProperty("HPS_SHEET_ID");if(!id)throw new Error("尚未完成後端設定，請講師執行 setup");return SpreadsheetApp.openById(id)}
function hash_(s){return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,String(s),Utilities.Charset.UTF_8).map(x=>((x+256)%256).toString(16).padStart(2,"0")).join("")}
function rows_(sheet){const n=sheet.getLastRow();return n>1?sheet.getRange(2,1,n-1,sheet.getLastColumn()).getValues():[]}
function locked_(fn){const l=LockService.getScriptLock();l.waitLock(30000);try{return fn()}finally{l.releaseLock()}}
function getRoom_(code,secret,admin){code=String(code||"").trim().toUpperCase();if(!/^[A-F0-9]{6}$/.test(code))throw Error("活動代碼不正確");const sheet=ss_().getSheetByName(ROOM_SHEET_),list=rows_(sheet);const i=list.findIndex(r=>String(r[0]).toUpperCase()===code);if(i<0||(admin&&hash_(secret||"")!==String(list[i][1])))throw Error(admin?"活動代碼或管理金鑰不正確":"找不到活動");return {code,sheet,row:i+2,open:list[i][2]===true}}
function createRoom(pin){
 const expected=PropertiesService.getScriptProperties().getProperty("HPS_SETUP_PIN");
 if(!expected||String(pin||"")!==expected)throw Error("建立活動 PIN 不正確");
 return locked_(()=>{const ss=ss_(),sh=ss.getSheetByName(ROOM_SHEET_),codes=new Set(rows_(sh).map(r=>String(r[0])));let code;do{code=Utilities.getUuid().replace(/-/g,"").slice(0,6).toUpperCase()}while(codes.has(code));const secret=Utilities.getUuid().replace(/-/g,"")+Utilities.getUuid().replace(/-/g,"");const n=sh.getLastRow()+1;sh.getRange(n,1,1,2).setNumberFormat("@");sh.getRange(n,1,1,4).setValues([[code,hash_(secret),true,new Date()]]);SpreadsheetApp.flush();return {code,secret,url:ScriptApp.getService().getUrl()}});
}
function roomInfo(code){const r=getRoom_(code,null,false);return {code:r.code,open:r.open}}
function decode_(v){const s=String(v);return /^[01]{20}$/.test(s)?s.split("").map(Number):null}
function submitAnswers(code,participant,answers){
 if(!/^[a-zA-Z0-9]{16,100}$/.test(String(participant||""))||!validateAnswers(answers))throw Error("作答資料格式不正確");
 return locked_(()=>{const r=getRoom_(code,null,false),sh=ss_().getSheetByName(ANSWER_SHEET_),old=rows_(sh).find(x=>String(x[0])===r.code&&String(x[1])===String(participant));if(old){const v=decode_(old[2]);if(!v)throw Error("既有作答資料格式異常，請聯繫講師");return {key:classify(v).key,repeated:true}}if(!r.open)throw Error("活動已停止收件");const n=sh.getLastRow()+1;sh.getRange(n,1,1,3).setNumberFormat("@");sh.getRange(n,1,1,4).setValues([[r.code,String(participant),answers.join(""),new Date()]]);SpreadsheetApp.flush();return {key:classify(answers).key,repeated:false}});
}
function stats_(r){const sh=ss_().getSheetByName(ANSWER_SHEET_),a=rows_(sh).filter(x=>String(x[0])===r.code).map(x=>decode_(x[2])).filter(Boolean);return {...summarize(a),open:r.open,code:r.code,url:ScriptApp.getService().getUrl()}}
function getStats(code,secret){return stats_(getRoom_(code,secret,true))}
function setRoomOpen(code,secret,open){return locked_(()=>{const r=getRoom_(code,secret,true);r.sheet.getRange(r.row,3).setValue(!!open);SpreadsheetApp.flush();r.open=!!open;return stats_(r)})}
