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
