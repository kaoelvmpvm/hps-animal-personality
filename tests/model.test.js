const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const context=vm.createContext({});
vm.runInContext(fs.readFileSync(__dirname+"/../src/model.js","utf8")+"\nthis.M={QUESTIONS,DIMENSIONS,ROLES,validateAnswers,classify,summarize}",context);
const M=context.M;
assert.equal(M.QUESTIONS.length,20);assert.equal(Object.keys(M.ROLES).length,13);
function mk(counts){return M.QUESTIONS.map(([id],i)=>M.QUESTIONS.slice(0,i+1).filter(q=>q[0]===id).length<=(counts[id]||0)?1:0)}
assert.equal(M.classify(mk({})).key,"LOW");
assert.equal(M.classify(Array(20).fill(1)).key,"HIGH");
assert.equal(M.classify(mk({A:3,B:4,C:0,D:0,E:0})).key,"AB");
assert.equal(M.classify(mk({A:3,B:1,C:0,D:5,E:0})).key,"AD");
assert.equal(M.classify(mk({A:3,C:3,B:5,D:0,E:0})).key,"MIX");
assert.equal(M.classify(mk({A:3})).key,"MIX");
assert.throws(()=>M.classify([1,0]));
const s=M.summarize([mk({A:3,B:4}),Array(20).fill(0)]);
assert.equal(s.n,2);assert.equal(s.yes[0],1);assert.equal(s.roles.AB,1);assert.equal(s.roles.LOW,1);assert.equal(s.dimensions[0].rate,.5);
const seen=new Set();let cases=0;
for(let A=0;A<=3;A++)for(let B=0;B<=5;B++)for(let C=0;C<=3;C++)for(let D=0;D<=5;D++)for(let E=0;E<=4;E++){const res=M.classify(mk({A,B,C,D,E}));assert.ok(M.ROLES[res.key]);seen.add(res.key);cases++}
assert.equal(seen.size,13);
console.log("PASS: 20 questions, 13 reachable roles, "+cases+" possible score profiles, special classifications, aggregation and invalid inputs.");
