const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const h=fs.readFileSync('index.html','utf8'),get=(a,b)=>h.slice(h.indexOf(a),h.indexOf(b,h.indexOf(a)+a.length));
const c={};vm.runInNewContext(get('function normalize(', '\n')+get('function studyGradeSheet(', 'function renderExamHistory(')+get('function studyEditalDiff(', 'function renderStudyCompare('),c);
const r=c.studyGradeSheet('a b – d e','a c d X e');
assert.equal(r.map(x=>x.status).join(','),'certa,errada,em branco,anulada,certa');
assert.throws(()=>c.studyGradeSheet('A B','A'),/mesma quantidade/);
assert.throws(()=>c.studyGradeSheet('AB','A'),/uma alternativa/);
const d=topics=>({syllabus:{subjects:[{name:'Direito Penal',topics:topics.map(([number,text])=>({number,text,page:45}))}]}});
const diff=c.studyEditalDiff(d([['3.1','A'],['3.2','B'],['3.3','C']]),d([['3.4','A'],['3.2','Alterado'],['3.7','Novo']]));
for(const x of ['added','removed','changed','renumbered'])assert.equal(diff[x].length,1);
console.log('Folha de prova e comparação: anulação, branco, validação, adição, remoção, alteração e renumeração.');

const bin=c.studyGradeSheet('C E - C','E E C X','binary');
assert.equal(bin.map(x=>x.status).join(','),'errada,certa,em branco,anulada');
assert.throws(()=>c.studyGradeSheet('A','C','binary'),/uma alternativa/);
assert.match(h,/GAB_DEFINITIVO_578_PRF_ESP_02/);
assert.match(h,/Alterações após recursos/);
