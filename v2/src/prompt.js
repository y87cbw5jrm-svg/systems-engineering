/* Produce an execution prompt from the choices, never from unselected suggestions. */
const period=s=>s+(s && !/[.!?…:]$/.test(s)?'.':'');
const nonempty=s=>s&&s.trim();
function promptFor(p){
  if(!ready(p))return '';
  const qs=questions(p),q=k=>qs.find(t=>t.id===k),a=p.answers;
  const val=k=>choiceText(q(k),a[k]).trim();
  const result=[], add=(...s)=>result.push(...s);
  const title=p.title.trim();
  const trial=has(a.focus,'trial')||qs.some(t=>t.extra&&t.name==='Creative freedom'&&has(a[t.id],'v3'));
  add('# '+(title||'Project brief')+' — programme of requirements (PvE)','');
  add(trial?'Prepare two distinct approaches to the following project. Explain the difference and the trade-offs, then wait for my choice before producing the full deliverable.':'Carry out the following project. Use the requirements to judge the result.','');
  add('Where my reviewed decisions below revise the original request, follow those decisions. Keep the remaining details of the request.','');
  add('## Original request',p.idea.trim(),'');
  add('## What to deliver');
  if(a.kind.note.trim())add('- Project detail — '+a.kind.note.trim());
  if(q('scope'))add('- Project focus — '+val('scope'));
  if(q('subject'))add('- Specific aim — '+val('subject'));
  add('- '+(trial?'Eventual deliverable':'Deliverable')+' — '+val('deliver'),'- Intended audience — '+val('people'),'- Intended outcome — '+val('goal'));
  const further=qs.filter(t=>t.extra);
  for(const t of further.filter(t=>t.role==='scope'))add('- Scope — '+val(t.id));
  const headings=[];

  if(!has(a.focus,'trial'))headings.push([q('focus').label,val('focus')]);
  else headings.push(['Show me alternatives for this decision',q('focus').label+(a.focus.note.trim()?'\n'+a.focus.note.trim():'')]);
  for(const t of qs.filter(t=>t.follow&&t.role!=='evidence'))headings.push([t.label,val(t.id)]);
  for(const t of further.filter(t=>t.role==='direction'||t.role==='reference')){
    if(t.name==='Creative freedom'&&has(a[t.id],'v3')){if(a[t.id].note.trim())headings.push(['Comparing the options',a[t.id].note.trim()]);continue;}
    headings.push([t.label,val(t.id)]);
  }
  if(headings.length){
    add('','## Agreed direction');
    for(const [k,v] of headings)add('- '+k+'\n  '+v.replaceAll('\n','\n  '));
  }
  const tests=evidencePairs(p);
  add('','## Requirements and acceptance checks');
  const outcomeCheck=checksFor(p,q('goal'))[0].check;
  const all=[['Meet the intended outcome for the audience above.',outcomeCheck],...tests];
  all.forEach(([need,test],i)=>add(`${i+1}. ${period(need)}\n   Check — ${period(test)}`));
  for (const t of qs.filter(t=>t.id==='must'||t.role==='must')){
    if(a[t.id].note.trim())add('- Further detail — '+a[t.id].note.trim());
  }
  const boundaries=selected(q('limits'),a.limits).filter(o=>!o.exclusive).map(o=>optionValue(o,a.limits));
  if(a.limits.note.trim())boundaries.push(a.limits.note.trim());
  for(const t of further.filter(t=>t.role==='avoid'))boundaries.push('Avoid — '+val(t.id));
  if(boundaries.length)add('','## Fixed constraints',...boundaries.map(t=>'- '+t));
  add('','## Preferences among acceptable results','- '+val('wish'));
  for(const t of further.filter(t=>t.role==='wish'))add('- '+val(t.id));
  add('','## How to check the work',period(val('proof')));
  for(const t of qs.filter(t=>t.follow&&t.role==='evidence'))add(period(val(t.id)));
  if(trial)add('For this first step, compare the proposed directions against the brief. Identify the checks that must wait until the work exists.');
  else add('Check the work against the requirements above. Report any unmet condition, uncertainty or test that could not be run. Do not claim that a person has tested or approved it unless they have.');
  if(Object.keys(p.resolved||{}).length)add('Apply the separately scoped limits described in the brief to their respective parts.');
  add('If two binding instructions conflict, ask me to resolve the conflict. Do not silently relax one to satisfy a preference.');
  return result.join('\n').trim();
}
function actualPrompt(p){return nonempty(p.customPrompt)?p.customPrompt:promptFor(p)}
function titleFor(p){return p.title||shorten(p.idea.replace(/^(?:I (?:would like|need|want) (?:to )?|Please )/i,'').replace(/^(?:an?|the) /i,'').replace(/[.!?]$/,''),64).replace(/^./,s=>s.toUpperCase())}
