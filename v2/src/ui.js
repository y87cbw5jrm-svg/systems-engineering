const esc=s=>String(s??'').replace(/[<>"'&]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=sel=>document.querySelector(sel);
const $$=sel=>Array.from(document.querySelectorAll(sel));
/* The five parts of a brief, each with its own colour and icon everywhere in the app. */
const tones=['project','purpose','must','wish','review'];
const iconBtn=(action,icon,label,extra='')=>`<button type="button" class="icon-btn" data-do="${action}" title="${esc(label)}" aria-label="${esc(label)}" ${extra}>${svg(icon)}</button>`;
const btn=(action,text,classes='',extra='')=>`<button type="button" data-do="${action}" class="${classes}" ${extra}>${text}</button>`;
const stage=$('#stage'),modal=$('#modal');
let userProject=null, current=null, working=A(), editing=false, timer;
let drafts=[], writing='', modelReady=false, inMemoryOnly=false;
// Retain the original storage keys so saved briefs survive a change of name.
const storageKey='folio.personal.v1',scratchKey='folio.idea.v1';
function loadLocal(){
  try{
    const rows=JSON.parse(localStorage.getItem(storageKey)||'[]');
    if(Array.isArray(rows))drafts=rows.filter(p=>p&&typeof p.idea==='string'&&typeof p.id==='string'&&p.answers&&Array.isArray(p.extras));
    writing=localStorage.getItem(scratchKey)||'';
  }catch{inMemoryOnly=true}
}
function persist(){
  try{localStorage.setItem(storageKey,JSON.stringify(drafts));localStorage.setItem(scratchKey,writing);inMemoryOnly=false}
  catch{if(!inMemoryOnly)toast('Browser storage is full or disabled. Save a copy before leaving.');inMemoryOnly=true}
}
function save(){
  if(!userProject)return;
  userProject.updated=Date.now();
  drafts=[userProject,...drafts.filter(p=>p.id!==userProject.id)];
  persist();
}
function toast(text,ms=3100){
  clearTimeout(timer);$('#toast').textContent=text;$('#toast').classList.add('show');
  timer=setTimeout(()=>$('#toast').classList.remove('show'),ms);
}
function header(){
  $('#navigation').innerHTML=`<button type="button" class="brand" data-do="home" aria-label="Systems Engineering home">${me()}<span>Systems <span>Engineering</span></span></button>
    <div class="nav-tools">${btn('library',svg('folder')+'<span>My briefs</span>','my-briefs')}
    ${iconBtn('help','help','How Systems Engineering works')}</div>`;
}
function mount(view,html,keep=false){
  document.body.dataset.view=view;stage.innerHTML=html;header();
  if(!keep){window.scrollTo({top:0,behavior:'instant'});stage.querySelector('h1')?.focus({preventScroll:true})}
}
const partsInShort=[
  'What kind of project it is, and what the AI should deliver.',
  'Who it is for, and what it should achieve.',
  'What you’d reject the work for missing, and the limits it must respect.',
  'What decides between two good results, and how you’ll check them.',
  'Change any answer, then copy the finished prompt into the AI you use.'
];
function home(){
  userProject=null;editing=false;current=null;
  mount('home',`<section class="wrap begin">
    <h1 tabindex="-1">What do you have <em>in mind?</em></h1>
    <p class="lede">Start with a rough idea. Answer a few questions to turn it into a clear brief for AI.</p>
    <div class="glow hero">
      <div class="peek">${crew()}</div>
      <form class="composer" id="new-brief">
        <div class="prompt">
          <textarea id="idea" aria-label="Your project idea" placeholder="Describe what you’d like the AI to create…" maxlength="8000" rows="3" aria-describedby="idea-error">${esc(writing)}</textarea>
          <div class="compose-actions">
            <button type="button" class="soft attach" data-do="attach">${svg('attach',18)}<span>Add notes</span></button>
            <input type="file" id="notes" accept=".txt,.md,.markdown,text/plain,text/markdown" hidden>
            <span id="charcount" aria-live="polite"></span>
            <button type="submit" class="primary">Start brief ${svg('arrow')}</button>
          </div>
        </div>
        <div id="idea-error" class="error" role="alert"></div>
        <div class="samples"><span>Try an example</span><div class="sample-list">
          ${samples.map(([i,s],n)=>btn('sample',svg(i)+`<span>${esc(s)}</span>`+svg('up',18),'chip',`data-index="${n}"`)).join('')}
        </div></div>
      </form>
    </div>
  </section>
  <section class="canvas how"><div class="wrap"><h2>How it goes</h2>
    <ol class="route">${partsInShort.map((text,i)=>`<li>${i?wire(i)+'<i class="turn"></i>':''}<div class="node">${tile(tones[i],tones[i])}<div><h3>${areas[i]}</h3><p>${text}</p></div></div></li>`).join('')}</ol>
  </div></section>`);
  $('#new-brief').addEventListener('submit',e=>{e.preventDefault();start()});
  $('#idea').addEventListener('input',textChanged);
  $('#notes').addEventListener('change',readFile);
  if(writing)textChanged();
}
function textChanged(){
  writing=$('#idea').value;
  $('#idea-error').textContent='';$('#idea').removeAttribute('aria-invalid');
  $('#charcount').textContent=writing.length>6500?writing.length+' / 8000':'';
  try{localStorage.setItem(scratchKey,writing)}catch{inMemoryOnly=true}
}
function setIdea(s){
  $('#idea').value=s;textChanged();$('#idea').focus();
}
async function readFile(e){
  const file=e.target.files[0];if(!file)return;
  e.target.value='';
  if(!/\.(txt|md|markdown)$/i.test(file.name)||file.size>40000)return toast('Choose a short plain text or Markdown file.');
  try{
    const text=await file.text();if(!$('#idea'))return;
    if(text.includes('\0'))return toast('Please use a plain text file.');
    const joined=[writing.trim(),text.trim()].filter(Boolean).join('\n\n');
    if(joined.length>8000)return toast('That would exceed 8,000 characters. Add a shorter extract.');
    setIdea(joined);toast('Notes added to your idea.')
  }catch{toast('Could not read that file. Try pasting the text instead.')}
}

let engineAvailable=null;
function availability(){
  if(!engineAvailable)engineAvailable=typeof OFFLINE!=='undefined'&&OFFLINE||!/^https?:$/.test(location.protocol)?Promise.resolve(false):
    fetch('/api/status',{cache:'no-store'}).then(r=>r.ok?r.json():{}).then(info=>!!info.local).catch(()=>false);
  return engineAvailable;
}
async function requestChoice(p,angle=''){
  if(!await availability())return null;
  let context=questions(p).filter(q=>p.answers[q.id]).map(q=>q.name+' — '+choiceText(q,p.answers[q.id])).join('. ');
  try{
    const response=await fetch('/api/question',{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',
      signal:AbortSignal.timeout(45000),body:JSON.stringify({idea:p.idea.slice(0,840),context:context.slice(0,670),kind:profiles[kindOf(p)]?.group||'',angle:angle.slice(0,240)})});
    if(!response.ok)return null;
    const s=await response.json();
    if(!s?.question||!s.question.endsWith('?')||!Array.isArray(s.options)||s.options.length!==3||s.options.some(o=>typeof o!=='string'))return null;
    if(questions(p).some(q=>compact(q.label).toLowerCase()===compact(s.question).toLowerCase()))return null;
    return s;
  }catch{return null}
}
const inFlight=new WeakMap();
function prepare(p){
  if(p.focus||p.suggestion||!kindOf(p)||pending(p).some(q=>['scope','subject'].includes(q.id)))return;
  const ref=p, kind=kindOf(p), text=p.idea;
  const key=JSON.stringify([kind,text,p.answers.scope,p.answers.subject]);
  if(inFlight.get(p)===key)return;
  inFlight.set(p,key);
  requestChoice(p,'a consequential design choice specific to the commissioned work').then(s=>{
    if(inFlight.get(ref)!==key)return;
    inFlight.delete(ref);
    if(s&&userProject===ref&&kindOf(ref)===kind&&text===ref.idea){
      // Keep late suggestions available without replacing a question in progress.
      if(!ref.focus)ref.suggestion=s;
      else if(s.question!==ref.focus.question)ref.alternative=s;
      else return;
      save();
    }
  })
}
function start(){
  const raw=$('#idea').value.trim();
  if(!strong(raw)){
    $('#idea-error').textContent='Describe a project or choose an example below.';
    $('#idea').setAttribute('aria-invalid','true');$('#idea').focus();return;
  }
  userProject=nextStep(newProject(raw));writing='';save();prepare(userProject);ask(userProject.step);
}
function showState(){
  const p=userProject;
  if(p.stage==='done'&&ready(p))return finalView();
  if(p.stage==='review'&&!pending(p).length)return review();
  ask(questions(p).some(q=>q.id===p.step)?p.step:pending(p)[0]?.id||'deliver');
}
/* The parts as stations on a line. A part has its colour once all of its questions have an answer. */
function progress(area,p){
  const qs=questions(p),left=pending(p),done=i=>qs.some(q=>q.area===i)&&!left.some(q=>q.area===i);
  return `<div class="flow" role="progressbar" aria-valuemin="1" aria-valuemax="5" aria-valuenow="${area+1}" aria-label="Step ${area+1} of 5. ${areas[area]}" style="--at:${area}">${areas.map((name,i)=>{
    const state=i===area?'cur':done(i)?'past':'fut';
    return `<div class="station ${state}">${i?wire(i,state==='fut'):''}<div class="node">${tile(tones[i],state==='fut'?'':tones[i],state==='past')}<b>${name}</b></div></div>`
  }).join('')}<div class="into ${area>2&&area<4?'bent':''}"></div></div>`
}
function projectLine(p,brief=true){
  const k=kindOf(p);
  return `<div class="project-line">${btn('original',svg(profiles[k]?.icon||'file',18)+`<span>${esc(titleFor(p))}</span>`+svg('edit',16),'project-name','aria-label="Edit project idea"')}
  ${brief?btn('preview',svg('eye',18)+'View brief','secondary preview-btn'):''}</div>`;
}
/* On a wide screen the brief grows next to the questions. */
function soFar(p){
  const known=questions(p).filter(q=>!answerProblem(q,p.answers[q.id]));
  return `<section class="side" aria-labelledby="so-far"><div class="panel"><h2 id="so-far">Your brief so far</h2>
    <p class="said">${esc(shorten(p.idea,260))}</p>
    ${areas.map((name,i)=>[name,i,known.filter(q=>q.area===i)]).filter(([,,rows])=>rows.length).map(([name,i,rows])=>`<div class="part">${tile(tones[i],tones[i])}<div><h3>${name}</h3>
      ${rows.map(q=>btn('edit-answer',`<span><span class="sr">Edit </span>${esc(q.name)}<b>${esc(choiceText(q,p.answers[q.id]).split('\n').map(line=>shorten(line,110)).slice(0,6).join('\n'))}</b></span>`+svg('edit',16),'known',`data-id="${esc(q.id)}"`)).join('')}</div></div>`).join('')}
  </div></section>`;
}
function optionHTML(o,n,q){
  const a=working, on=has(a,o.id), id='ans-'+o.id;
  const optfield=!!o.input||o.own, type=q.multi?'checkbox':'radio';
  let input='';
  if(optfield){
    const val=o.own?a.custom:(a.fields[o.id]||'');
    input=`<div class="answer-more" ${on?'':'hidden'}>
       <textarea data-field="${o.id}" aria-label="${esc(o.own?'Your own answer':o.label+' details')}" maxlength="1600" rows="${q.customCheck&&o.own?3:2}" placeholder="${esc(o.input||q.customHint||'What would you prefer?')}">${esc(val)}</textarea>
       ${q.customCheck&&o.own?`<label class="field-title" for="custom-check">How could we check this? <span>Optional</span></label>
        <textarea id="custom-check" data-field="check" rows="2" maxlength="800" placeholder="Describe an example or a test">${esc(a.check)}</textarea>`:''}
      </div>`;
  }
  return `<div class="choice ${on?'on':''}" data-choice="${o.id}">
     <label for="${id}" class="option"><input id="${id}" type="${type}" name="choice" value="${o.id}" ${on?'checked':''}>
      ${o.icon?tile(o.icon,tones[q.area]):''}<span class="mark ${q.multi?'square':''}">${svg('check',14)}</span>
      <span class="option-text">${esc(o.label)}${o.fromIdea?' <span class="tag">From your idea</span>':''}</span></label>
      ${o.test&&q.id==='must'?`<div class="criterion" ${on?'':'hidden'}>${esc(o.test)}</div>`:''}
      ${input}
   </div>`;
}
function ask(id,edit=false,initial=null,source=null){
  const p=userProject;
  const qs=questions(p),q=source||qs.find(q=>q.id===id);
  if(!q){nextStep(p);return showState()}
  if(q.id==='focus'&&!p.focus)p.focus=clone(q.focus);
  p.step=id;p.stage='ask';editing=edit;current=q;working=A(clone(initial||p.answers[id]||{}));
  const index=qs.filter(x=>!p.answers[x.id]?.inferred||x.id===id).findIndex(x=>x.id===id)+1;
  const remaining=qs.filter(t=>t.id!==id&&answerProblem(t,p.answers[t.id]));
  const last=!remaining.length;
  const noteOpen=!!working.note||q.role==='reference';
  const retry=!edit&&(q.id==='focus'||(q.extra&&q.source==='local'));
  mount('ask',`<section class="wrap work">
    ${projectLine(p)}
    ${progress(q.area,p)}
    <div class="two"><form id="qa" class="${tones[q.area]}">
      <div class="sheet ask-sheet">
       <div class="step-kicker">${me()}<span class="pill">${esc(areas[q.area])}</span><span>${edit?'Edit answer':'Question '+index}</span>
       ${q.source==='local'?`<span class="ai-caption" title="A question suggested by the local model">${svg('spark',16)} Tailored</span>`:''}</div>
       <h1 id="question-title" tabindex="-1">${esc(q.label)}</h1>
       <p id="question-hint" class="sub">${esc(q.hint)}</p>
        <div class="options ${q.grid?'grid':''}" role="group" aria-labelledby="question-title" aria-describedby="question-hint">${q.options.map((o,n)=>optionHTML(o,n,q)).join('')}</div>
        <div class="minirow">
          ${btn('detail',svg('plus',18)+'Add a detail','mini',`aria-controls="notes-area" aria-expanded="${noteOpen}" ${noteOpen?'hidden':''}`)}
          ${retry?btn('another',svg('rotate',18)+'Different question','mini swap'):''}
        </div>
        <div class="notes-area" id="notes-area" ${noteOpen?'':'hidden'}>
          <label class="field-title" for="detail-text">${q.role==='reference'?'Your reference or a description':'Additional detail'} ${q.role!=='reference'&&!working.note?' <span>Optional</span>':''}</label>
          <textarea maxlength="1600" id="detail-text" rows="2" data-field="note" placeholder="${q.role==='reference'?'A link or a description of the reference':'Anything else the AI should know about this answer?'}">${esc(working.note)}</textarea>
        </div>
      </div>
      <div class="actions"><p id="answer-error" role="alert" class="error"></p>
        ${btn('back',svg('back')+(edit?'Cancel':'Back'),'secondary')}
        <button type="submit" class="primary">${edit?'Save answer':last?'Review brief':'Continue'} ${svg('arrow')}</button>
      </div>
    </form>${soFar(p)}</div>
  </section>`);
  $('#qa').addEventListener('change',e=>{if(e.target.name==='choice')selectOption(e.target.value)});
  $('#qa').addEventListener('input',e=>{
    const f=e.target.dataset.field;if(!f)return;
    if(f==='own')working.custom=e.target.value;
    else if(f==='check'||f==='note')working[f]=e.target.value;
    else working.fields[f]=e.target.value;
    $('#answer-error').textContent='';
    rememberWork();
  });
  $('#qa').addEventListener('submit',e=>{e.preventDefault();forward()});
  save()
}
function rememberWork(){
  userProject.buffer={id:current.id,answer:clone(working)};
  save();
}
function selectOption(id){
  const q=current,o=q.options.find(x=>x.id===id);
  if(!o)return;
  if(!q.multi||o.exclusive)working.ids=has(working,id)&&q.multi?[]:[id];
  else if(has(working,id))working.ids=working.ids.filter(v=>v!==id);
  else working.ids=[...working.ids.filter(v=>!q.options.find(x=>x.id===v)?.exclusive),id];
  $('#answer-error').textContent='';
  for(const node of $$('.choice')){
    const yes=has(working,node.dataset.choice);
    node.classList.toggle('on',yes);
    node.querySelector('input').checked=yes;
    node.querySelectorAll('.answer-more,.criterion').forEach(el=>el.hidden=!yes)
  }
  if((o.input||o.own)&&has(working,id))$('[data-field="'+id+'"]')?.focus();
  rememberWork();
}

let backTarget='',paused=null;
function resumePaused(p){
  const prev=paused;
  paused=null;backTarget='';
  const valid=prev&&p.id===prev.project&&kindOf(p)===prev.kind&&questions(p).some(q=>q.id===prev.id&&q.label===prev.label);
  if(!valid)return false;
  p.buffer={id:prev.id,answer:prev.answer};
  ask(prev.id,false,prev.answer);
  return true;
}
function forward(confirmed=false){
  const p=userProject,q=current;
  let problem=answerProblem(q,working);
  if(q.role==='reference'&&!compact(working.note))problem='Add the example or describe it before continuing.';
  if(problem){
    $('#answer-error').textContent=problem;
    const field=$$('.answer-more:not([hidden]) textarea:not(#custom-check)').find(t=>!t.value.trim());
    field?.focus();return;
  }
  if(q.id==='kind'&&kindOf(p)&&!has(working,kindOf(p))&&!confirmed){
    confirmBox('Change the project type?','Questions about the previous type will no longer apply. Your project description and any named audience will stay.', 'Change type',()=>forward(true));return;
  }
  const old=kindOf(p);
  const a=clone(working);
  if(!has(a,'own')){a.custom='';a.check=''}
  for(const key of Object.keys(a.fields))if(!has(a,key))delete a.fields[key];
  if(a.inferred)delete a.inferred;
  if(q.id==='kind'||q.id==='focus')p.focus=q.focus?clone(q.focus):p.focus;
  setAnswer(p,q,a);delete p.buffer;delete p.resolved;
  if((q.id==='kind'&&kindOf(p)!==old)||q.id==='scope'||q.id==='subject'){
    inFlight.delete(p);
    prepare(p);
  }
  let fromEditing=editing;editing=false;
  const qs=questions(p), idx=qs.findIndex(x=>x.id===q.id);
  if(fromEditing&&backTarget&&resumePaused(p))return;
  backTarget='';
  const missing=pending(p)[0];
  const next=qs.slice(idx+1).find(x=>!p.answers[x.id]?.inferred);
  if(!fromEditing&&next&&(!missing||idx<qs.indexOf(qs.find(x=>x.id===missing.id))))return ask(next.id);
  if(missing)return ask(missing.id);
  review(fromEditing?q.id:'');
}
function previous(){
  const p=userProject;
  delete p.buffer;
  const qs=questions(p),i=qs.findIndex(q=>q.id===current.id);
  if(editing){
    if(resumePaused(p))return;
    if(pending(p)[0])return ask(pending(p)[0].id);
    return review()
  }
  if(current.extra&&!p.answers[current.id]){
    p.extras=p.extras.filter(x=>x.id!==current.id);
    return review()
  }
  const prev=qs.slice(0,i).reverse().find(x=>!p.answers[x.id]?.inferred);
  if(prev)return ask(prev.id);
  writing=p.idea;save();home()
}
function answerRow(q,p,all=false){
  const a=p.answers[q.id],done=!answerProblem(q,a);
  const title=q.extra&&q.source==='local'?q.label:q.name;
  let answer=done?choiceText(q,a):'Still to answer';
  let inner=`<span class="answer-value ${done?'':'faded'}">${esc(answer)}</span>`;
  if(done&&q.id==='focus'){
    inner=`<span class="answer-sub">${esc(q.label)}</span>`+inner;
  }
  if(done){
    const checks=checksFor(p,q,a);
    if(checks.length){
      inner=checks.map(({condition,check},n)=>`<span class="answer-value">${esc(condition)}</span>
        <span class="answer-check">${svg('check',12)}<span>${esc(check)}${all?' '+btn('check-edit','Edit check','edit-check',`data-id="${esc(q.id)}" data-index="${n}"`):''}</span></span>`).join('')+
        (a.note.trim()?`<span class="answer-value">${esc(a.note)}</span>`:'');
    }
  }
  // Under the heading Requirements, the first answer needs no label that says so again.
  return `<div class="answer-row"><div class="answer-main"><div class="answer-label ${title===areas[q.area]&&!a?.inferred?'sr':''}">${esc(title)}
     ${a?.inferred?'<span class="tag">From your idea</span>':''}</div>${inner}</div>
     <div class="row-btns">${q.extra&&all?iconBtn('remove-extra','trash','Remove this question',`data-id="${esc(q.id)}"`):''}
     ${done||all?iconBtn('edit-answer','edit','Edit '+title,`data-id="${esc(q.id)}"`):''}</div></div>`
}
function changeCheck(p,id,n){
  const q=questions(p).find(t=>t.id===id);
  const item=checksFor(p,q)[n];
  dialog('How will you judge this?',`<p class="sub">${esc(item.condition)}</p>
    <label for="judge" class="field-title">Acceptance check</label>
    <textarea id="judge" rows="4" maxlength="1200">${esc(item.check)}</textarea>
    ${btn('reset-check','Use suggested check','mini')}
    <div class="dialog-actions">${btn('close','Cancel','soft')}${btn('save-check','Save check','primary')}</div>`);
  $('[data-do="reset-check"]').onclick=()=>{$('#judge').value=item.proposed;$('#judge').focus()};
  $('[data-do="save-check"]').onclick=()=>{
    const value=$('#judge').value.trim();
    if(!value){$('#judge').setCustomValidity('Describe what would count as success.');$('#judge').reportValidity();$('#judge').oninput=e=>e.target.setCustomValidity('');return}
    p.tests=p.tests||{};
    if(value===item.proposed)delete p.tests[item.key];else p.tests[item.key]=value;
    invalidatePrompt(p);hide();review(id);
  };
  $('#judge').focus()
}
function reviewBody(p,full=false){
  const qs=questions(p),h=full?'h2':'h3';
  return `<div class="answer-set">${areas.slice(0,4).map((name,i)=>{
    const rows=qs.filter(q=>q.area===i).map(q=>answerRow(q,p,full)).join('');
    const idea=i?'':`<div class="answer-row"><div class="answer-main">
      <div class="answer-label">Original idea</div><span class="answer-value orig" ${p.idea.length>240?'tabindex="0" role="region" aria-label="Original idea"':''}>${esc(p.idea)}</span>
      </div>${iconBtn('original','edit','Edit original idea')}</div>`;
    return rows?`<div class="part ${tones[i]}"><div class="part-head">${tile(tones[i],tones[i])}<${h}>${name}</${h}></div>${idea}${rows}</div>`:'';
  }).join('')}</div>`;
}
function preview(){
  const p=userProject;
  const y=clone(p);
  if(current&&!answerProblem(current,working))setAnswer(y,current,working);
  dialog('Your brief so far',`<p class="sub">Review your choices. You can change any answer before creating the prompt.</p>
    ${reviewBody(y)}<div class="dialog-actions">${btn('close','Back to questions','primary')}</div>`,'wide')
}
function review(returnTo=''){
  const p=userProject;
  if(pending(p).length)return ask(pending(p)[0].id);
  current=null;editing=false;p.stage='review';p.step='';delete p.buffer;save();
  const issues=conflicts(p);
  mount('review',`<section class="wrap work">
    ${projectLine(p,false)}
    ${progress(4,p)}
    <div class="sheet review-sheet">
    <div class="step-kicker review">${me()}<span class="pill">Review</span><span>Programme of requirements</span></div>
    <h1 tabindex="-1">Does this capture your vision?</h1>
    <p class="sub">Check the requirements and how you’ll judge them. You can edit any answer or ask for another question.</p>
    ${issues.length?`<div class="conflict" role="alert">${tile('warning','bad')}<h2>Check two limits</h2>${issues.map(c=>`<p>“${esc(c.low.label)}” and “${esc(c.high.label)}” may conflict.</p>`).join('')}
    <p>Correct the limits below or confirm they apply to separate parts.</p>${btn('resolve','These apply to different parts','secondary')}</div>`:''}
    ${btn('deepen',svg('plus')+'Ask another question','secondary top-deepen')}
    ${reviewBody(p,true)}
    <div class="review-tail"><h2>Ready to use this brief?</h2>
      <p class="sub">If a decision still feels unsettled, ask another question.</p>
      <div class="review-actions">${btn('deepen',svg('plus')+'Ask another question','secondary')}
        ${btn('approve','Yes, create my prompt '+svg('arrow'),'primary',issues.length?'disabled':'')}</div>
    </div></div>
    ${btn('last',svg('back')+'Back to questions','secondary end-link')}</section>`);
  if(returnTo){
    const el=$$('[data-do="edit-answer"]').find(b=>b.dataset.id===returnTo);
    el?.scrollIntoView({block:'center'});el?.focus({preventScroll:true})
  }
}
function finalView(){
  const p=userProject;if(!ready(p))return review();
  current=null;p.stage='done';p.step='';save();
  mount('done',`<section class="wrap work narrow">
    <div class="sheet final-sheet"><div class="glow cheer">${crew('happy')}</div>
    <div class="final-kicker"><span class="pill review">${svg('check',16)} Brief complete</span></div>
    <h1 tabindex="-1">Your AI prompt is ready.</h1>
    <p class="sub">Copy it into the AI you want to use. You can also edit the text here.</p>
    <div class="output-tools">
     ${btn('copy',svg('copy')+'Copy prompt','primary')}
     ${btn('download',svg('download')+'Download','secondary','title="Download as a Markdown file"')}
     ${iconBtn('print','print','Print or save as PDF')}</div>
    ${p.previousManual?`<div class="past-edit">Your answers changed. ${btn('earlier','View earlier hand edits','mini')}</div>`:''}
    <label class="sr" for="final-text">Editable AI prompt</label>
    <textarea id="final-text" spellcheck="true" rows="16">${esc(actualPrompt(p))}</textarea>
    <div class="print-only"></div>
    <div class="output-info"><span id="counts"></span>${btn('restore','Restore generated text','mini',p.customPrompt?'':'hidden')}</div>
    <div class="final-actions">
     ${btn('review',svg('back')+'Review answers','secondary')}
     ${btn('new',svg('plus')+'New brief','secondary')}
    </div></div>
  </section>`);
  const update=()=>{
    const s=$('#final-text').value;
    $('.print-only').textContent=s;
    $('#counts').textContent=(s.trim()?s.trim().split(/\s+/).length:0)+' words';
    $('[data-do="restore"]').hidden=s===promptFor(p);
    for(const action of ['copy','download','print'])$('[data-do="'+action+'"]').disabled=!s.trim();
  };
  $('#final-text').addEventListener('input',()=>{
    update();p.customPrompt=$('#final-text').value;save()
  });
  update()
}
async function copyPrompt(){
  const s=$('#final-text').value;
  try{
    await navigator.clipboard.writeText(s);
  }catch{
    let t=$('#final-text');t.focus();t.select();
    try{if(!document.execCommand('copy'))throw Error()}
    catch{toast('The text is selected. Use your device’s Copy command.');return}
  }
  const button=$('[data-do="copy"]');if(!button)return;
  button.innerHTML=svg('check')+'Copied';toast('Prompt copied');
  setTimeout(()=>{if(button.isConnected)button.innerHTML=svg('copy')+'Copy prompt'},2000);
}
function download(){
  const a=document.createElement('a'),raw=$('#final-text').value;
  a.href=URL.createObjectURL(new Blob([raw+'\n'],{type:'text/markdown;charset=utf-8'}));
  const s=titleFor(userProject).normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g,'-').slice(0,49).replace(/-+$/,'');
  a.download=(s||'systems-engineering')+'-pve.md';document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}

let onConfirm=null;
function hide(){if(modal.open)modal.close();onConfirm=null}
function dialog(title,html,variant=''){
  modal.className=variant;
  modal.innerHTML=`<div class="modal-head"><h2 id="modal-heading">${esc(title)}</h2>${iconBtn('close','close','Close')}</div>${html}`;
  if(!modal.open)modal.showModal();modal.scrollTop=0;modal.querySelector('button')?.focus({preventScroll:true});
}
function confirmBox(title,description,label,cb,negative=false){
  onConfirm=cb;
  dialog(title,`<p class="sub">${esc(description)}</p>
    <div class="dialog-actions">${btn('close','Cancel','soft')}${btn('confirm',esc(label),negative?'primary danger':'primary')}</div>`)
}
function help(){
  dialog('How Systems Engineering works',`<div class="help-content">
    <p>A <i>programma van eisen</i> (PvE) describes what a result has to achieve and how you’ll judge it.</p>
    <h3>1. Describe the project</h3><p>A sentence is enough to start. Choose an example to try the interview.</p>
    <h3>2. Set the priorities</h3><p>Pick an answer or write your own. A requirement is something you’d reject the work for missing. A preference helps you choose between results that pass.</p>
    <h3>3. Decide when it’s ready</h3><p>Review the brief, change your answers or ask another question. Copy the finished prompt into your chosen AI. Systems Engineering does not start the project itself.</p>
    <div class="privacy">${svg('lock')}<div><strong>Storage and privacy</strong>
    <p>${inMemoryOnly?'Browser storage is unavailable. Save a copy before leaving.':'Briefs are saved in this browser. You can delete them in My briefs.'} ${modelReady?'This private preview sends your idea and selected details to a model on this workspace for suggested questions. It uses no external AI service.':'The built-in interview works in your browser.'}</p></div></div></div>`)
}
/* A saved brief has the colour of the part it has got to. */
const toneOf=p=>p.stage==='ask'?tones[questions(p).find(q=>q.id===p.step)?.area??0]:'review';
function library(){
  dialog('My briefs',`<div class="lib-head"><p class="sub">${inMemoryOnly?'Available during this session.':'Saved in this browser.'}</p>${btn('new',svg('plus')+'New brief','secondary')}</div>
  ${drafts.length?`<div class="draft-list">${drafts.map(p=>{
    const d=new Date(p.updated).toLocaleDateString('en-GB',{day:'numeric',month:'short'});
    return `<div class="draft-row"><button type="button" class="draft-title" data-do="open" data-id="${esc(p.id)}">
    ${tile(profiles[kindOf(p)]?.icon||'file',toneOf(p),p.stage==='done')}<span><strong>${esc(titleFor(p))}</strong><small>${p.stage==='done'?'Complete':p.stage==='review'?'Ready to review':'In progress'} · ${esc(d)}</small></span></button>
    ${iconBtn('rename','edit','Rename brief',`data-id="${esc(p.id)}"`)}
    ${iconBtn('delete','trash','Delete brief',`data-id="${esc(p.id)}"`)}</div>`
  }).join('')}</div>`:`<div class="empty-note">${me()}<span>Your first brief will appear here as soon as you start answering questions.</span></div>`}`)
}
function rename(p){
  dialog('Name your brief',`<label class="field-title" for="rename">Brief name</label>
    <input id="rename" maxlength="90" value="${esc(titleFor(p))}">
    <div class="dialog-actions">${btn('library','Cancel','soft')}${btn('rename-save','Save name','primary',`data-id="${esc(p.id)}"`)}</div>`);
  $('#rename').focus();$('#rename').select()
}
function changeIdea(){
  dialog('Edit project idea',`<p class="sub">Changing the idea will refresh the tailored questions. You can review any answers that still apply.</p>
    <label class="field-title" for="revised">Original request</label>
    <textarea id="revised" rows="5" maxlength="8000">${esc(userProject.idea)}</textarea>
    <div class="dialog-actions">${btn('close','Cancel','soft')}${btn('update','Update idea','primary')}</div>`)
}

let ticket=0;
function deepen(){
  const controls=[['smart','Ask about this project','spark'],['ambition','Scope of the first version','file'],['must','Additional requirements','check'],['style','Style and tone','palette'],['pitfalls','What to avoid','close'],['reference','A reference I have in mind','eye'],['freedom','What the AI can decide','shapes']];
  dialog('What needs more thought?',`<p class="sub">Choose a topic for the next question. You can return here as often as you like.</p>
    <div class="more-list">${controls.map(([id,text,i])=>btn('more',tile(i,'wish')+`<span>${text}</span>`+svg('chevron'),'more',`data-id="${id}"`)).join('')}</div>`)
}
function unused(p,skip){
  const f=profiles[kindOf(p)]||profiles.other;
  const alt=[
    [f.fork[0],...f.fork.slice(1)],
    ['Where might a first attempt go wrong?','Too much assumed knowledge','Too many steps to reach the result','An approach that feels too generic','Trying to include too much'],
    ['Which situation should the AI design for?','A first-time user without guidance','Someone using it regularly under time pressure','An expert who needs precise control'],
    ['What should the first version let you judge?','Whether the main idea works','Whether the result feels right','Whether the project is feasible within the limits'],
    ['What should the AI do if key information is missing?','Pause and ask for the missing information','Mark the gap and continue with the rest','Offer a provisional assumption for me to approve'],
    ['What would make a later revision easier?','Keep decisions and reasons together','Break the work into independently editable parts','Document the process so somebody else can repeat it']
  ];
  const existing=new Set([...questions(p).map(q=>q.label),skip]);
  const a=alt.find(([question])=>!existing.has(question))||alt[1];
  return {question:a[0],options:a.slice(1),source:'rules'};
}
async function more(type){
  const p=userProject,t=++ticket;
  let suggestion=null;
  if(type==='smart'){
    suggestion=p.alternative||p.suggestion;
    const asked=questions(p).map(q=>q.label);
    if(!suggestion||asked.includes(suggestion.question)){
      dialog('One more decision',`<p class="sub finding" role="status">${me('busy')} Finding a question for your project…</p>
        <div class="dialog-actions">${btn('instant','Use a built-in question','secondary')}</div>`);
      suggestion=await requestChoice(p,'a new concrete scope choice, different from these earlier questions: '+[p.focus?.question,...p.extras.map(e=>e.question)].join(' '));
      if(t!==ticket||!modal.open||userProject!==p)return;
      if(!suggestion||asked.includes(suggestion.question))suggestion=unused(p);
    }
  }
  if(type==='instant')suggestion=unused(p);
  if(suggestion&&suggestion.source==='local'){p.suggestion=null;p.alternative=null}
  const item=extraFor(p,type,suggestion);
  p.extras.push(item);hide();ask(item.id)
}
function another(){
  const p=userProject, q=current;
  const alt=p.alternative||p.suggestion;
  const swap=alt&&alt.question!==q.label?alt:unused(p,q.label);
  if(q.id==='focus'){
    p.alternative=clone(p.focus);
    p.focus=clone(swap);
  }else{
    const x=p.extras.find(e=>e.id===q.id);if(!x)return;
    Object.assign(x,swap);
  }
  delete p.answers[q.id];delete p.buffer;invalidatePrompt(p);
  ask(q.id,false);
}
function resume(p){
  userProject=p;hide();editing=false;backTarget='';
  if(p.stage==='ask'&&!p.focus)prepare(p);
  if(p.stage==='ask'&&p.buffer?.id===p.step)return ask(p.step,false,p.buffer.answer);
  showState()
}
function run(action,id,el){
  const p=userProject,find=()=>drafts.find(item=>item.id===id);
  switch(action){
    case 'home':hide();home();break;
    case 'new':
      if(writing.trim()&&!userProject)return confirmBox('Start again?','This will clear the idea you have typed. Saved briefs will stay in My briefs.','Start again',()=>{writing='';persist();home()});
      writing='';persist();hide();home();break;
    case 'sample':{
      const sample=samples[Number(el.dataset.index)][2];
      if(writing.trim()&&!samples.some(s=>s[2]===writing))return confirmBox('Replace your idea?','Using this example will replace the text you typed.','Use example',()=>setIdea(sample));
      setIdea(sample);break;
    }
    case 'library':library();break;
    case 'rename':rename(find());break;
    case 'rename-save':{const item=find();item.title=compact($('#rename').value).slice(0,90);persist();if(item===p&&$('.project-name span'))$('.project-name span').textContent=titleFor(p);library();break}
    case 'delete':{
      const item=find();confirmBox('Delete this brief?',titleFor(item)+ ' will be removed from this browser.','Delete',()=>{
        drafts=drafts.filter(d=>d.id!==id);persist();if(p?.id===id)home();library()
      },true);break;
    }
    case 'open':resume(find());break;
    case 'help':help();break;
    case 'attach':$('#notes').click();break;
    case 'preview':preview();break;
    case 'earlier':
      dialog('Your previous text',`<p class="sub">These edits were saved before your answers changed. Copy anything you want to keep.</p><label for="old-output" class="field-title">Previous prompt</label><textarea id="old-output" readonly rows="12">${esc(p.previousManual)}</textarea><div class="dialog-actions">${btn('close','Close','primary')}</div>`,'wide');
      $('#old-output').focus();$('#old-output').select();break;
    case 'close':ticket++;hide();break;
    case 'back':previous();break;
    case 'original':changeIdea();break;
    case 'update':{
      const text=$('#revised').value.trim();
      if(!strong(text)){ $('#revised').setCustomValidity('Give your project a little more detail.');$('#revised').reportValidity();$('#revised').oninput=e=>e.target.setCustomValidity('');return }
      if(text===p.idea)return hide();
      confirmBox('Refresh the interview?','Your revised idea will replace the old one. Unrelated answers and extra questions will be cleared.','Refresh',()=>{
        userProject=resetIdea(p,text);save();prepare(userProject);showState()
      });break;
    }
    case 'detail':$('#notes-area').hidden=false;el.setAttribute('aria-expanded','true');el.hidden=true;$('#detail-text').focus();break;
    case 'confirm':{const cb=onConfirm;hide();cb?.();break}
    case 'edit-answer':
      hide();
      if(current?.id===id){stage.querySelector('.options input')?.focus();return}
      backTarget=current?.id||'';
      paused=current?{id:current.id,kind:kindOf(p),label:current.label,project:p.id,answer:clone(working)}:null;
      ask(id,true);break;
    case 'last':ask(questions(p).at(-1).id);break;
    case 'review':review();break;
    case 'check-edit':changeCheck(p,id,Number(el.dataset.index));break;
    case 'remove-extra':
      confirmBox('Remove this question?',p.extras.find(x=>x.id===id).question,'Remove',()=>{
        p.extras=p.extras.filter(x=>x.id!==id);delete p.answers[id];invalidatePrompt(p);review()
      },true);break;
    case 'deepen':deepen();break;
    case 'more':more(id);break;
    case 'instant':more('instant');break;
    case 'another':another();break;
    case 'approve':
      if(ready(p))finalView();else review();
      break;
    case 'copy':copyPrompt();break;
    case 'download':download();break;
    case 'print':window.print();break;
    case 'restore':confirmBox('Restore the generated text?','Your manual changes to the prompt will be lost. Your answers will stay.','Restore',()=>{p.customPrompt='';finalView()});break;
    case 'resolve':
      p.resolved=Object.fromEntries(conflicts(p).map(c=>[c.key,true]));invalidatePrompt(p);review();break;
  }
}
document.addEventListener('click',e=>{
  const el=e.target.closest('button[data-do]');
  if(el&&!el.disabled)run(el.dataset.do,el.dataset.id,el)
});
modal.addEventListener('click',e=>{
  if(e.target!==modal)return;
  const r=modal.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom){ticket++;hide()}
});
modal.addEventListener('cancel',()=>{ticket++;onConfirm=null});
document.addEventListener('keydown',e=>{
  if(e.isComposing)return;
  if(modal.open){
    if(e.key==='Enter'&&e.target.id==='rename')$('[data-do="rename-save"]')?.click();
    return;
  }
  if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){
    const form=$('#new-brief')||$('#qa');
    if(form){e.preventDefault();form.requestSubmit()}return
  }
  if(!$('#qa')||e.ctrlKey||e.metaKey||e.altKey||e.target.matches('textarea,button,input:not([type="radio"]):not([type="checkbox"])'))return;
  if(/^[1-9]$/.test(e.key)){
    const input=$$('.option input')[Number(e.key)-1];
    if(input){e.preventDefault();input.click()}
  }else if(e.key==='Enter'){e.preventDefault();$('#qa').requestSubmit()}
});
loadLocal();home();availability().then(isOn=>{modelReady=isOn});
