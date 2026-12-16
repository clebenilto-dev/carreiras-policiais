const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const h=fs.readFileSync('index.html','utf8'),get=(a,b)=>h.slice(h.indexOf(a),h.indexOf(b,h.indexOf(a)+a.length));
const c={plus:(d,n)=>{const x=new Date(d+'T00:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)}};
vm.runInNewContext(get('function normalize(', '\n')+get('function careerMatches(', 'function renderCareers(')+get('function careerProgressData(', 'function renderCareerProgress('),c);
const papers=[{career:'Polícia Civil MG',id:1},{career:'Polícia Penal MT',id:2},{id:3}];
assert.equal(c.careerDocsOnly(papers,'Polícia Civil MG',true).map(x=>x.id).join(','),'1,3');
assert.equal(c.careerDocsOnly(papers,'Polícia Penal MT',false).map(x=>x.id).join(','),'2');
const snapshot=c.careerProgressData('Polícia Civil MG',{syllabus:{subjects:[{topics:[{done:true},{done:false},{needsReview:true}]}]}},{
 sessions:[{career:'Polícia Civil MG',date:'2026-12-16',minutes:30},{career:'Polícia Penal MT',date:'2026-12-16',minutes:100},{date:'2026-12-16',minutes:99}],
 attempts:[{career:'Polícia Civil MG',topic:'Penal',correct:true},{career:'Polícia Penal MT',topic:'Penal',correct:false}],
 reviews:[{career:'Polícia Civil MG',due:'2026-12-16',done:false},{career:'Polícia Penal MT',due:'2026-12-16',done:false}]
},'2026-12-16');
assert.equal(snapshot.today,30);assert.equal(snapshot.week,30);assert.equal(snapshot.month,30);
assert.equal(snapshot.total,1);assert.equal(snapshot.correct,1);assert.equal(snapshot.due.length,1);
assert.equal(snapshot.done,1);assert.equal(snapshot.topics,2);
console.log('Carreiras: materiais vinculados, legado visível, e indicadores sem mistura de histórico.');
