/* Personal quiz integration in a minimal DOM stub. */
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
function node(){return{style:{setProperty(){}},classList:{add(){},toggle(){}},dataset:{},children:[],append(...v){this.children.push(...v)},replaceChildren(...v){this.children=v},setAttribute(){},addEventListener(){},value:"",textContent:"",hidden:false}}
const nodes=new Map();
const ctx=vm.createContext({document:{getElementById(id){if(!nodes.has(id))nodes.set(id,node());return nodes.get(id)},createElement:node,querySelectorAll(){return []}},window:{scrollTo(){}},console,confirm:()=>true});
for(const file of ["model.js","app.js"])vm.runInContext(fs.readFileSync(__dirname+"/../src/"+file,"utf8"),ctx);
vm.runInContext("this.T={start,answer,finish,state,openGallery,displayView}",ctx);
const T=ctx.T;
assert.equal(nodes.get("galleryCards").children.length,13);
T.start();assert.equal(T.state.view,"quiz");assert.equal(T.state.q,0);
for(let i=0;i<20;i++)T.answer(1);
assert.equal(T.state.q,20);
T.finish();assert.equal(T.state.result.key,"HIGH");assert.equal(nodes.get("resultName").textContent,"堅毅大象");assert.equal(nodes.get("profileScores").children.length,5);
assert.ok(nodes.get("resultSummary").textContent.includes("值得肯定"));assert.ok(nodes.get("resultChallenge").textContent.includes("挑戰"));assert.ok(nodes.get("resultSupport").textContent.includes("健多多"));
T.openGallery();assert.equal(T.state.view,"galleryView");T.openGallery();nodes.get("galleryBack").onclick();assert.equal(T.state.view,"result");
nodes.get("retakeBtn").onclick();assert.equal(T.state.q,0);assert.equal(T.state.result,null);assert.equal(T.state.answers.every(x=>x===null),true);
for(let i=0;i<20;i++)T.answer(0);
T.finish();assert.equal(T.state.result.key,"LOW");assert.equal(nodes.get("resultName").textContent,"自在翠鳥");
const app=fs.readFileSync(__dirname+"/../src/app.js","utf8");
assert.ok(!/localStorage|sessionStorage|fetch\s*\(|google\.script|XMLHttpRequest/.test(app));
console.log("PASS: private quiz 20 questions, 13 gallery entries, result, five personal scores, gallery return, retake, no answer persistence or transmission.");
