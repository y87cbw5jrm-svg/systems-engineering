const assert = require('node:assert/strict');
const {test}=require('node:test');
const fs=require('node:fs');
const src=['profiles','logic','prompt'].map(n=>fs.readFileSync(__dirname+'/../src/'+n+'.js','utf8')).join('\n');
const {profiles,A,questions,answerProblem,setAnswer,ready,pending,newProject,conflicts,kindOf,actualPrompt,resetIdea,extraFor,inferInfo,selected,thinIdea,choiceText}=new Function(src+
'\nreturn {profiles,A,questions,answerProblem,setAnswer,ready,pending,newProject,conflicts,kindOf,actualPrompt,resetIdea,extraFor,inferInfo,selected,thinIdea,choiceText}')();
const q=(p,id)=>questions(p).find(q=>q.id===id);
const answer=(p,id,answer)=>setAnswer(p,q(p,id),typeof answer==='string'?A({ids:[answer]}):A(answer));
function complete(p,answers={}){
  let n=0;
  while(pending(p).length&&n++<30){
    let first=pending(p)[0];
    answer(p,first.id,answers[first.id]||(first.id==='limits'?'clear':first.options[0].id));
  }
  assert(n<30);return p;
}
for (const [kind,text] of Object.entries({
  site:'I want a portfolio website for my architecture studio.',
  writing:'Write a feature article about the people keeping bookshops alive.',
  app:'Build a web app for young families to compare nearby schools.',
  research:'Compare train travel and air travel in Europe.',
  visual:'Design a new logo for our book club.',
  plan:'Plan the launch of our reusable cup.',
  product:'Design a kitchen cabinet for a very small studio.',
  media:'Produce a documentary about local history.',
  other:'Help me work out a better way to organise our Sunday afternoons.'
}))test('End-to-end '+kind,()=>{
  const p=newProject(text);
  if(kind==='other')answer(p,'kind','other');
  assert.equal(kindOf(p),kind);
  assert(!ready(p));assert.equal(actualPrompt(p),'');
  complete(p);assert(ready(p));
  const body=actualPrompt(p);
  assert(body.includes(text));assert(!body.includes('undefined'));
  for(const key of ['deliver','goal','people','focus','wish','proof']){
    assert(body.includes(choiceText(q(p,key),p.answers[key])),key+' missing');
  }
  assert(body.includes(profiles[kind].needs[0][1]));
  assert(!body.includes(profiles[kind].needs[1][0]));
});
test('Bespoke supplementary requirements and checks survive',()=>{
  const p=complete(newProject('Build a website that lets artists sell their own work.'),{
    must:{ids:['v1','own'],custom:'Include a credit for every artist\nShow original dimensions',check:'Verify against the printed catalogue.'},
    limits:{ids:['format','resources','avoid'],fields:{format:'HTML',resources:'£900',avoid:'No paid services'}},
    wish:{ids:['own'],custom:'Give the paintings space.'}
  });
  assert(ready(p));
  for(const s of ['Include a credit','Show original','Verify against','HTML','£900','No paid services','paintings space'])assert(actualPrompt(p).includes(s));
  assert(!q(p,'follow'));
});
test('Additional test if a custom condition lacks evidence',()=>{
  const p=complete(newProject('Create a booking app for a pottery studio'),{must:{ids:['own'],custom:'Must be suitable for a screen reader'}});
  assert(q(p,'follow').role==='evidence');
  assert(actualPrompt(p).includes('Show where the result'));
  assert(q(p,'focus').label.includes('booking'));
});
test('Reject contradictory, blank or out-of-range choices',()=>{
  const p=newProject('Design a logo for my startup');
  for(let a of [A(),A({ids:['bogus']}),A({ids:['v0','base']}),A({ids:['own'],custom:' not sure '})])assert(answerProblem(q(p,'must'),a));
  assert(answerProblem(q(p,'limits'),A({ids:['resources']})));
});
test('The readiness check finds contradictory explicit bounds',()=>{
  for(const [l,h] of [['at least 1,000 words','under 800 words'],['minimum 20 pages','at most 10 pages'],['over £500','maximum £500'],['exactly 5 slides','no more than 4 slides']]){
    const p=complete(newProject('Make a presentation. I need '+l+'.'),{limits:{ids:['format'],fields:{format:h}}});
    assert(!ready(p),l+' / '+h);assert.equal(conflicts(p).length,1);
    answer(p,'limits','clear');assert(ready(p));
  }
});
test('Inferred answers shorten the interview and remain editable',()=>{
  let p=newProject('Build a working app for busy parents so that they can split school runs.');
  for(let key of ['people','deliver','goal','kind'])assert(p.answers[key]?.inferred,key);
  assert(!pending(p).some(q=>q.id==='people'));assert.equal(p.answers.people.custom,'busy parents');
  answer(p,'people','v2');assert.equal(p.answers.people.inferred,undefined);complete(p);assert(ready(p));
  assert(!p.answers.goal.custom.startsWith('so that'));
});
test('Drafting a trial changes the instruction and next question',()=>{
  let p=complete(newProject('Build an app for dog walkers'),{focus:'trial'});
  assert(actualPrompt(p).includes('wait for my choice'));assert.equal(q(p,'follow').name,'Comparison');
  answer(p,'focus','v0');assert(!q(p,'follow'));assert(!actualPrompt(p).includes('wait for my choice'));
});
test('A change of subject or type cannot retain stale answers',()=>{
  let p=complete(newProject('Design a logo for a painting business'));
  answer(p,'kind','research');assert.equal(Object.keys(p.answers).length,1);assert(!ready(p));assert.equal(p.focus,null);
  complete(p);const n=resetIdea(p,'A novel about an orchard.');assert.equal(kindOf(n),'writing');assert(!ready(n));assert.equal(n.id,p.id);
});
test('User can request further questions, including references',()=>{
  const p=complete(newProject('Create a website to present my work'));
  for(const type of ['reference','must','pitfalls','freedom','style','ambition']){
    const e=extraFor(p,type);p.extras.push(e);assert(!ready(p));
    if(type==='reference')assert(answerProblem(q(p,e.id),A({ids:['v0']})));
    answer(p,e.id,{ids:['v0'],note:'Example '+type});assert(ready(p));
    assert(actualPrompt(p).includes('Example '+type),type);
  }
});
test('Even a detailed first request needs commissioner approval',()=>{
  const p=newProject('Create an app\\nAudience: Local students\\nDeliverable: Mobile source code\\nGoal: Compare travel costs\\nConstraints: Must work offline\\nPreference: Simplicity\\nTest: Use a saved itinerary'.replaceAll('\\n','\n'));
  assert.equal(pending(p).length,2);assert(!ready(p));complete(p);assert(ready(p));
});
test('Can reach review with every offered answer on every profile',()=>{
  let paths=0;
  for(const [k,f] of Object.entries(profiles)){
    const p=complete(newProject('My custom project'),{kind:k});
    for(const item of questions(p)){
      for(const o of item.options){
        const copy=JSON.parse(JSON.stringify(p));
        answer(copy,item.id,{ids:[o.id],custom:'Custom value',fields:{[o.id]:'My limit'}});
        complete(copy);
        assert(ready(copy),k+' '+item.id+' '+o.id);
        assert(!/\b(undefined|null|NaN)\b/.test(actualPrompt(copy)));paths++;
      }
    }
  }
  console.log('Paths checked:',paths);
});
test('A vague project gets a decision that specifies the actual work',()=>{
  let p=newProject('Make me an app');
  assert.equal(pending(p)[0].id,'scope');
  answer(p,'scope','v0');
  assert.equal(pending(p)[0].id,'subject');
  assert.equal(q(p,'subject').label,'Which task should it make easier?');
  answer(p,'subject','v0');complete(p);
  assert(actualPrompt(p).includes('Plan my day and prioritise tasks'));
  assert(!actualPrompt(p).includes('Track my spending'));
  answer(p,'scope','v1');
  assert(!p.answers.subject);assert(!p.answers.focus);
  assert.equal(q(p,'subject').label,'What should a customer be able to do?');
  complete(p);
  assert(!actualPrompt(p).includes('Plan my day'));
  assert(actualPrompt(p).includes('Book or change an appointment'));
  assert(!q(newProject('Make an app for friends to settle shared expenses.'),'scope'));
  for(const kind of Object.keys(profiles)){
    for(let i=0;i<4;i++){
      const d=newProject('My project');answer(d,'kind',kind);answer(d,'scope','v'+i);
      assert(q(d,'subject').options.length>=4);
    }
  }
});
test('Several open questions survive a change of priority',()=>{
  const p=complete(newProject('Write an article about the people running miniature railways'),{
    focus:'trial',must:{ids:['own'],custom:'List every station'},limits:{ids:['source'],fields:{source:'My interview notes'}},
    'follow-evidence':'v1','follow-sources':'v2'
  });
  assert.equal(questions(p).filter(q=>q.follow).length,3);
  assert(actualPrompt(p).includes('Try a representative example'));
  assert(actualPrompt(p).includes('Keep the facts fixed'));
  answer(p,'focus','v0');
  assert.equal(questions(p).filter(q=>q.follow).length,2);
  assert.equal(q(p,'follow').follow,'evidence');
  assert(ready(p));
  assert(actualPrompt(p).includes('Keep the facts fixed'));
  answer(p,'must','v0');
  assert.equal(q(p,'follow').follow,'sources');assert.equal(p.answers.follow.ids[0],'v2');
  assert(!actualPrompt(p).includes('Try a representative example'));
  assert(actualPrompt(p).includes('Keep the facts fixed'));
});
test('Common ways of naming a goal are recognised verbatim',()=>{
  for(const phrase of ['The goal is to','The main objective is to','The purpose is to']){
    const p=newProject('Design a website. '+phrase+' teach urban gardening.');
    assert.equal(p.answers.goal.custom,'teach urban gardening');
  }
});
