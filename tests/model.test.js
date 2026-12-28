const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const context=vm.createContext({});
vm.runInContext(fs.readFileSync(__dirname+"/../src/model.js","utf8")+"\nthis.M={QUESTIONS,DIMENSIONS,ROLES,validateAnswers,classify}",context);
const M=context.M;
assert.equal(M.QUESTIONS.length,20);assert.equal(Object.keys(M.ROLES).length,13);
for(const [key,role] of Object.entries(M.ROLES)){
  for(const field of ["summary","challenge","support"]) assert.ok(typeof role[field]==="string"&&role[field].length>15,`${key}: ${field}`);
  assert.ok(role.support.includes("健多多"),`${key}: support should name the tool`);
}
function mk(counts){return M.QUESTIONS.map(([id],i)=>M.QUESTIONS.slice(0,i+1).filter(q=>q[0]===id).length<=(counts[id]||0)?1:0)}
assert.equal(M.classify(mk({})).key,"LOW");
assert.equal(M.classify(Array(20).fill(1)).key,"HIGH");
assert.equal(M.classify(mk({A:3,B:4,C:0,D:0,E:0})).key,"AB");
assert.equal(M.classify(mk({A:3,B:1,C:0,D:5,E:0})).key,"AD");
assert.equal(M.classify(mk({A:3,C:3,B:5,D:0,E:0})).key,"MIX");
assert.equal(M.classify(mk({A:3})).key,"MIX");
assert.throws(()=>M.classify([1,0]));
const seen=new Set();let cases=0;
for(let A=0;A<=3;A++)for(let B=0;B<=5;B++)for(let C=0;C<=3;C++)for(let D=0;D<=5;D++)for(let E=0;E<=4;E++){const res=M.classify(mk({A,B,C,D,E}));assert.ok(M.ROLES[res.key]);seen.add(res.key);cases++}
assert.equal(seen.size,13);
console.log("PASS: 20 questions, 13 reachable roles, "+cases+" possible score profiles, special classifications and invalid inputs.");
