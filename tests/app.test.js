/* Test actual client-side functions in a minimal DOM stub without a browser dependency. */
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),crypto=require("node:crypto");
function node(){return{style:{setProperty(){}},classList:{add(){},toggle(){}},dataset:{},append(){},replaceChildren(){},setAttribute(){},addEventListener(){},getContext(){return{fillRect(){}}},value:"",textContent:"",hidden:false}}
const nodes=new Map();const data=new Map();
const ctx=vm.createContext({document:{getElementById(id){if(!nodes.has(id))nodes.set(id,node());return nodes.get(id)},createElement:node,querySelectorAll(){return []}},window:{scrollTo(){}},location:{href:"https://example.test/app/",search:""},localStorage:{getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)},crypto:crypto.webcrypto,URL,URLSearchParams,console,setTimeout,clearTimeout,setInterval,clearInterval});
for(const file of ["model.js","qr.js","app.js"])vm.runInContext(fs.readFileSync(__dirname+"/../src/"+file,"utf8"),ctx);
vm.runInContext("this.T={localCall,classify,drawQR,QRCode,QRErrorCorrectLevel,state}",ctx);
const T=ctx.T,room=T.localCall("createRoom","");
assert.equal(room.code.length,6);assert.ok(room.secret);
assert.equal(T.localCall("roomInfo",room.code).open,true);
const yes=Array(20).fill(1),no=Array(20).fill(0);
const res=T.localCall("submitAnswers",room.code,"id1",yes);assert.equal(res.key,"HIGH");
assert.equal(T.localCall("submitAnswers",room.code,"id1",no).repeated,true);
let s=T.localCall("getStats",room.code,room.secret);assert.equal(s.n,1);assert.equal(s.roles.HIGH,1);
assert.throws(()=>T.localCall("getStats",room.code,"bad"));
T.localCall("setRoomOpen",room.code,room.secret,false);assert.throws(()=>T.localCall("submitAnswers",room.code,"id2",no));
T.localCall("setRoomOpen",room.code,room.secret,true);T.localCall("submitAnswers",room.code,"id2",no);
s=T.localCall("getStats",room.code,room.secret);assert.equal(s.n,2);assert.equal(s.roles.LOW,1);
const qr=new T.QRCode(0,T.QRErrorCorrectLevel.M);qr.addData(room.url+"?room="+room.code);qr.make();assert.ok(qr.getModuleCount()>20);assert.equal(qr.isDark(0,0),true);
T.drawQR(room.url+"?room="+room.code);assert.ok(nodes.get("qrCanvas").width>100);
console.log("PASS: client startup, room create, anonymous submission, duplicate protection, admin auth, open/close, statistics, QR matrix.");
