const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');
const scripts=[...html.matchAll(/<script(?: [^>]*)?>([\s\S]*?)<\/script>/g)].map(x=>x[1]).filter(x=>x.trim());
for(const source of scripts)new vm.Script(source);
const source=scripts.find(x=>x.includes('function cpProgram'));
const get=(a,b)=>source.slice(source.indexOf(a),source.indexOf(b,source.indexOf(a)+a.length));
let id=0;
const ctx={uid:()=>String(++id),console};
vm.runInNewContext(get('function normalize(', '\n')+'\n'+get('const ED_SUBJECTS=', 'function edProgram(')+get('function cpHeading(', 'edProgram=cpProgram;'),ctx);
const parse=lines=>ctx.cpProgram(lines.map(([page,text])=>({page,text})));
for(const separator of [': ',' – ',' ']){
  const x=parse([[4,'CONTEÚDO PROGRAMÁTICO'],[4,'CONHECIMENTOS ESPECÍFICOS'+separator+'1. Estatuto municipal'],[5,'2. Atribuições da Guarda Civil'],[6,'Língua Portuguesa: 1. Interpretação de texto'],[7,'ANEXO II – Calendário']]);
  const s=x.subjects.find(s=>/específicos/i.test(s.name));assert.ok(s);
  assert.equal(s.topics.map(t=>t.text).join('|'),'Estatuto municipal|Atribuições da Guarda Civil');
  assert.equal(s.topics[1].page,5);
  assert.ok(x.subjects.some(s=>/portuguesa/i.test(s.name)));
}
const x=parse([[2,'CONTEÚDO PROGRAMÁTICO'],[2,'CONHECIMENTOS ESPECÍFICOS'],[2,'1. REGIME DISCIPLINAR'],[3,'2. Proteção do patrimônio municipal']]);
assert.equal(x.subjects[0].topics.length,2);
assert.equal(x.subjects[0].topics[0].text,'REGIME DISCIPLINAR');
console.log('4 cenários de edital e scripts válidos');
if(process.argv[2]){
  const rows=fs.readFileSync(process.argv[2],'utf8').split('\f').flatMap((p,i)=>p.split('\n').map(text=>({page:i+1,text:text.trim()})).filter(r=>r.text));
  const pcmg=ctx.cpProgram(rows);
  assert.equal(pcmg.subjects.length,12);
  const penal=pcmg.subjects.find(s=>s.name==='Noções de Direito Penal');
  assert.equal(penal.page,45);
  assert.deepEqual(Array.from(penal.topics,t=>t.number),['3.1','3.2','3.3','3.4','3.5','3.5.1','3.5.2','3.6','3.6.1','3.6.2','3.7','3.7.1','3.7.2','3.7.3','3.7.4']);
  assert.ok(penal.topics.every(t=>t.page===45&&t.text.length>0));
  assert.ok(!pcmg.subjects.some(s=>/let[ií]cia|de acordo/i.test(s.name)));
  console.log('PCMG/FGV 04/2024: 12 matérias, 15 itens numerados de Penal na página 45 e nenhuma assinatura como matéria.');
}
