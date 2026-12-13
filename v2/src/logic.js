/* The interview is rebuilt from the brief after every choice. No model decides what is binding. */
const areas = ['Project','Purpose','Requirements','Priorities','Review'];
const compact=s=>String(s??'').trim().replace(/\s+/g,' ');
const shorten=(s,n=70)=>{s=compact(s);return s.length>n?s.slice(0,n-1).replace(/\s+\S*$/,'')+'…':s};
const strong=s=>compact(s).length>2 && /[\p{L}\p{N}]/u.test(s) && !/^(?:not sure|i don.?t know|tbd|unsure|idk|n\/a|maybe|unknown|something|test|\?+|no idea|whatever|none|help|make something)$/i.test(compact(s));
const clone=obj=>JSON.parse(JSON.stringify(obj));
const A=k=>({ids:[],note:'',custom:'',check:'',fields:{},...k});
const has=(a,id)=>!!a?.ids?.includes(id);
const O=(id,label,more={})=>({id,label,...more});
const opts=rows=>rows.map((entry,i)=>typeof entry==='string'?O('v'+i,entry):O('v'+i,entry[0],{test:entry[1]}));
const customOpt=(label='In my own words')=>O('own',label,{own:true});
function classify(idea){
  const ranked=Object.entries(profiles).map(([id,f])=>({id,at:compact(idea).search(f.match)})).filter(a=>a.at>=0).sort((a,b)=>a.at-b.at);
  if(!ranked.length)return '';
  // For a deliverable such as “a research report for an app”, favour the requested work.
  if(/^(?:i (?:want|need) (?:you )?to |please )?(?:research|investigate|compare|analy[sz]e)\b/i.test(compact(idea)))return 'research';
  const first=ranked[0];
  if(first.id==='plan' && !/^(?:please )?(?:plan|organise|organize|design a plan|make a plan)\b/i.test(idea)){
    const specific=ranked.find(r=>['app','site','visual','writing','media'].includes(r.id)&&r.at<first.at+32);
    if(specific)return specific.id;
  }
  if(first.id==='product' && ranked[1]?.at<first.at+24 && /app|site|writing|visual/.test(ranked[1].id))return ranked[1].id;
  return first.id;
}
function inferAudience(idea){
  const m=compact(idea).match(/\b(?:for|aimed at|intended for|to help|helps?|used by|designed for|targeting|audience(?: is)?)\s*[:–-]?\s+((?:(?:my|our|an?|the|busy|new|young|older|local|first[- ]time|working|independent|non[- ]technical|small|secondary|primary|school|university|freelance|prospective|potential|existing|general|adult|beginner|professional|uk|british|dutch|international|remote|internal|everyday|teenage|high|urban|rural|disabled|single|retired|small business|business|fellow|college|other|beginning|experienced)\s+){0,4}(?:customers?|readers?|employees?|team|myself|parents?|colleagues?|beginners?|experts?|families|friends|clients?|children|kids|students?|teenagers?|managers?|decision[- ]makers?|investors?|designers?|founders?|audience|visitors?|photographers?|runners?|cyclists?|travellers?|teachers?|patients?|owners?|commuters?|homeowners?|professionals?|nurses?|developers?|artists?|volunteers?|members?|workers?|subscribers?|guests?|adults?|learners?|residents?|people|users?|the public)\b(?: (?:aged|ages|under|over) [\d–\- ]+(?:to \d+)?)?)(?=\s*(?:$|[.,!?:;\r\n]|(?:who|to|so|with|on|in|using|at|looking|that|interested|get|plan|use|book|check|build|find|decide|compare|share|learn|track|explore|create|order|choose|buy|manage)\b))/i);
  if(!m || /^(people|users|a team|the audience)$/i.test(m[1]))return '';
  return compact(m[1]);
}
function inferNeed(idea){
  const values=compact(idea).split(/(?<=[.!?;])\s+|\s*•\s*/).filter(s=>/\b(?:must(?:n.t)?|never|cannot|can.t|no more than|at least|under [£$€\d]|without|do not|don.t|avoid|required|mandatory|exactly|only use)\b/i.test(s) && s.length<=155);
  return values.slice(0,2);
}
function thinIdea(s,kind){
  const audience=inferAudience(s);
  const text=audience?compact(s).replace(audience,' '):compact(s);
  const left=text.replace(profiles[kind]?.match||/$^/,' ').replace(/\b(i|a|an|the|my|own|want|would|need|like|please|can|could|you|to|create|make|me|some|help|with|build|design|write|plan|this|for|good|nice|best|great|beautiful|amazing|modern|simple|new|will|it|develop|about|project|something|idea|do|cool|is|of|very|professional|clean|and|web|mobile|online|working|personal|basic)\b/gi,' ').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  return left.length<3 || (!kind&&compact(s).split(/\s+/).length<4);
}
// Only verbatim, explicitly signposted statements are carried over without another question.
function readField(idea,names,limit=250){
  const found=idea.match(new RegExp('(?:^|\\n)\\s*(?:[-*]\\s*)?(?:'+names+')\\s*[:–—]\\s*([^\\n]+)','i'));
  if(!found)return '';
  const text=compact(found[1]);
  return text.length<=limit&&strong(text)?text:'';
}
function inferOutcome(idea){
  const explicit=readField(idea,'goal|objective|primary goal|intended outcome|aim|purpose');
  if(explicit)return explicit;
  const match=compact(idea).match(/\b(?:so that|the (?:main )?(?:goal|objective|aim|purpose) is(?: to)?|in order to|(?:it|the result|the project) (?:should|must) (?:let|allow|enable))\s+([^.!?;\n]{10,150})(?=[.!?;]|$)/i);
  if(match)return compact(match[0]).replace(/^(?:so that|in order to|the (?:main )?(?:goal|objective|aim|purpose) is(?: to)?)\s+/i,'');
  const help=compact(idea).match(/\b(?:that (?:helps?|lets?|allows?|enables?)|to help)\s+([^.!?;]{10,120})(?=[.!?;]|$)/i);
  if(help)return 'Help '+compact(help[1]);
  if(/\b(?:web ?site|landing page|portfolio)\b/i.test(idea)){
    const purpose=compact(idea).match(/(?:it should|it must) ((?:show|display|highlight|help|make|give|bring|explain|showcase|attract|encourage|allow|let|sell)\b[^.!?;]{7,105})(?=[.!?;]|$)/i);
    if(purpose)return compact(purpose[1]);
  }
  return '';
}
function inferDelivery(idea){
  const field=readField(idea,'deliverable|output|what to deliver|final deliverable');
  if(field)return field;
  const m=idea.match(/\b(?:working (?:app(?:lication)?|web(?:site| app)|software|prototype)(?: with (?:the |full )?source code)?|interactive prototype|clickable prototype|first draft|(?:complete|finished|polished|final) (?:draft|article|piece|report|essay|manuscript)|reproducible analysis|editable template|print-ready (?:poster|brochure|PDF))\b/i);
  if(m&&/(?:avoid|no|not|never|instead of|without|rather than)(?: an?)?\s*$/i.test(idea.slice(0,m.index)))return '';
  return m?m[0]:'';
}
function inferInfo(idea){
  const kind=classify(idea),a={};
  if(kind)a.kind=A({ids:[kind],inferred:true});
  const fields={
    people:readField(idea,'audience|intended users?|target audience|for|users?')||inferAudience(idea),
    deliver:inferDelivery(idea),
    goal:inferOutcome(idea),
    limits:readField(idea,'fixed limits?|constraints?|hard limits?'),
    wish:readField(idea,'preference|top priority|wish|tie-breaker'),
    proof:readField(idea,'acceptance check|test|how to check|verification')
  };
  Object.entries(fields).forEach(([id,value])=>{
    if(value)a[id]=A({ids:['own'],custom:value,inferred:true});
  });
  return a;
}
function followUpsFor(p){
  const a=p.answers;
  const context=compact([p.idea,a.goal?.custom,a.scope?.custom,a.deliver?.custom].filter(Boolean).join(' '));
  const rows=[];
  if(!a.focus)return rows;
  function add(key,name,label,hint,choices){
    // Keep the original first-question id so existing drafts can be reopened.
    rows.push({id:rows.length?'follow-'+key:'follow',key,name,label,hint,choices});
  }
  if(has(a.focus,'trial') || /two (?:different )?(?:directions|versions|approaches|options)/i.test(context)){
    add('compare','Comparison','What should the two approaches test?','Pick a difference that would help you make a decision.',
      ['A familiar solution against an unexpected one','The simplest approach against a more ambitious version','Two different interpretations of the intended style','Two ways to achieve the same outcome within the same limits']);
  }
  if(a.must&&has(a.must,'own')&&!compact(a.must.check)){
    add('evidence','Checking your requirements','How should your own requirements be judged?','You added a condition in your own words. Pick the best way to verify it.',
      ['Show where the result satisfies each condition','Try a representative example and report the result','Give me a comparison to judge for myself','Provide a test I can run before accepting the work']);
  }
  if(has(a.limits,'source')||has(a.must,'v1')&&kindOf(p)==='visual'){
    add('sources','Use of sources','How closely should the AI follow the material?','Keep control of what can be introduced.',
      ['Use only the supplied material and flag any gaps','Use it as a starting point and verify additions independently','Keep the facts fixed but reinterpret the presentation']);
  }
  if(!rows.length&&(has(a.must,'base')||a.scope)&&/^(app|site|other|product)$/.test(kindOf(p))){
    add('boundary','Boundary of the work','Where should the first version stop?','The core idea leaves some room. Decide how much work belongs in this attempt.',
      ['Demonstrate the smallest useful result','Complete a typical case from beginning to end','Cover the usual cases and the most important failures']);
  }
  return rows;
}

function newProject(idea){
  const a=inferInfo(idea);
  return {id:globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2),idea:idea.trim(),answers:a,extras:[],stage:'ask',step:'',suggestion:null,focus:null,title:'',customPrompt:'',updated:Date.now()};
}
const kindOf=p=>p.answers.kind?.ids?.[0]||'';
function selected(q,a){
  return (a?.ids||[]).map(id=>q.options.find(x=>x.id===id)).filter(Boolean);
}
function optionValue(o,a){
  if(o.own)return a.custom.trim();
  if(o.input)return o.label+' — '+a.fields[o.id]?.trim();
  return o.value||o.label;
}
const entries=(q,a)=>selected(q,a).map(o=>optionValue(o,a));
const firstValue=(q,a)=>entries(q,a)[0]||'';
function choiceText(q,a){
  return entries(q,a).join(q.multi?'\n':'')+(a?.note?.trim()?'\n'+a.note.trim():'');
}
function pickFork(p,kind){
  if(p.focus)return p.focus;
  const f=profiles[kind]||profiles.other;
  const outcome=selected({options:opts(f.goal)},p.answers.goal)[0]?.label||'';
  const scope=selected({options:opts(f.scope)},p.answers.scope)[0]?.label||'';
  const topic=subjectFor(p);
  const detail=topic&&p.answers.subject?choiceText({options:[...opts(topic.slice(1)),customOpt()]},p.answers.subject):'';
  const cue=[p.idea,p.answers.scope?.custom||scope,detail,p.answers.goal?.custom||'',outcome].join(' ');
  if(/(?:multiple[- ]choice|questions?|interview)/i.test(cue)&&/(?:pve|requirements?|prompt|brief|vision)/i.test(cue))
    return {question:'How should the interview decide when to stop?',options:['When the essential requirements are known and I approve the brief','When I choose to finish, with any gaps flagged','When a worked example meets the agreed checks'],source:'rules'};
  if(kind==='writing'&&/fiction|novel|bedtime|fairy tale|short story|short stories/i.test(cue))
    return {question:'Whose eyes should we see the story through?',options:['The main character telling their own story','A narrator who stays close to one character','A narrator who can follow several characters'],source:'rules'};
  if(kind==='app'&&/shared expenses|share expenses|split (?:costs|expenses|bills)|shared .*expenses/i.test(cue))
    return {question:'How should the group split a bill?',options:['Divide it equally among everyone','Let me select who took part in each expense','Allow custom amounts or percentages for each person'],source:'rules'};
  let found=forks.find(([match],i)=>{
    if([0,1,7].includes(i)&&!['app','site','visual','other'].includes(kind))return false;
    return match.test(cue)
  });
  const special=found?found.slice(1):null;
  if(special)return {question:special[0],options:special.slice(1),source:'rules'};
  if(p.suggestion)return p.suggestion;
  return {question:f.fork[0],options:f.fork.slice(1),source:'rules'};
}
function questions(p){
  const kind=kindOf(p), f=profiles[kind]||profiles.other;
  const out=[],a=p.answers;
  const add=(id,area,name,label,hint,options,meta={})=>{
    const q={id,area,name,label,hint,options:options.slice(),...meta};
    if(q.allowOwn!==false)q.options.push(customOpt(q.ownLabel));
    out.push(q);return q;
  };
  add('kind',0,'Project type','What kind of project is this?','Choose the closest match. You can describe anything unusual in the next step.',
    Object.keys(profiles).map(k=>O(k,profiles[k].group,{icon:profiles[k].icon})),{allowOwn:false,grid:true});
  if(!kind)return out;
  if(thinIdea(p.idea,kind)||a.scope){
    add('scope',0,'Project focus','What do you have in mind?','Choose the closest starting point, or describe the subject yourself.',opts(f.scope),{ownLabel:'Describe my project'});
    const topic=subjectFor(p);
    if(topic)add('subject',0,'Specific aim',topic[0],'Pick the closest example or describe exactly what you have in mind.',opts(topic.slice(1)),{ownLabel:'Describe my own idea'});
  }
  add('deliver',0,'Deliverable','What should the AI deliver?','Choose the result you want to receive from this project.',opts(f.deliver));
  add('people',1,'Audience','Who is this primarily for?','Think of the person using the result, even if someone else is paying for it.',opts(f.people),{ownLabel:'A different or more specific audience'});
  const who=a.people?.custom||'';
  add('goal',1,'Intended outcome',kind==='site'?'What should visitors be able to do?':kind==='writing'?'What should the piece do for its readers?':kind==='app'?'What should the software help people do?':'What should this project achieve?',
      who && who.length<70?'Keep your audience in mind — '+who+'.':'Pick the outcome that would make the project worthwhile.',opts(f.goal));
  const focus=pickFork(p,kind);
  add('focus',1,'Direction',focus.question,'Choose a direction, or ask to see alternatives before committing.',
    [...opts(focus.options),O('trial','I’d like to compare two approaches first')],{source:focus.source,focus});
  const proposed=inferNeed(p.idea).map((text,i)=>O('given'+i,text,{fromIdea:true,test:'Compare the result with this condition in the original request.'}));
  add('must',2,'Requirements','What must the result get right?','Choose every condition you would reject the work for missing.',
    [...proposed,...opts(f.needs),O('base','The core outcome is enough',{exclusive:true,value:'No additional requirements beyond the agreed outcome and limits.'})],
    {multi:true,ownLabel:'Add my own requirements',customHint:'Write one requirement per line',customCheck:true});
  const measures={
   app:['Technology or platform','e.g. Run on iOS 17 and later'],
   site:['Technology or format','e.g. Use plain HTML, CSS and JavaScript'],
   writing:['Length or format','e.g. 800–1,000 words, supplied as a Word document'],
   research:['Scope or format','e.g. UK figures, from 2021 onwards'],
   visual:['File type or dimensions','e.g. Editable SVG and print-ready A3 PDF'],
   product:['Size or materials','e.g. Must fit a 60 cm wide space'],
   media:['Duration or format','e.g. 45 seconds, vertical 9:16 video']
  };
  const measure=measures[kind]||['Format or tools','e.g. An editable spreadsheet'];
  add('limits',2,'Constraints','Are there any fixed limits?','Set the boundaries the AI must respect. Choose all that apply.',[
    O('format',measure[0],{input:measure[1]}),
    O('resources','Budget or deadline',{input:'e.g. Under £500, ready by 15 June'}),
    O('source','Material it must use',{input:'Describe the source, supplied file or reference link'}),
    O('avoid','Things to avoid',{input:'e.g. No paid services or subscriptions'}),
    O('clear','No further limits',{exclusive:true,value:'No further constraints beyond the original request.'})
    ],{multi:true,ownLabel:'Another constraint'});
  for(const {id,key,name,label,hint,choices} of followUpsFor(p)){
    add(id,2,name,label,hint,opts(choices),{follow:key,role:key==='evidence'?'evidence':'direction'});
  }
  add('wish',3,'Preference','What matters most between good options?','If two versions meet every requirement, which quality should decide between them?',
    [...opts(f.wants),O('open','Leave this choice to the AI',{value:'No preferred tie-breaker. Use judgement and explain any material trade-off.'})]);
  add('proof',3,'Acceptance check','How should the result be checked?','Choose the evidence you want with the work. Any checks that need a real person should be left for them.',opts(f.proof));
  for (const extra of p.extras){
    add(extra.id,3,extra.name,extra.question,extra.hint||'Refine the brief in your own words or choose one of the suggestions.',opts(extra.options),{extra:true,source:extra.source,ownLabel:extra.ownLabel,customCheck:extra.role==='must',role:extra.role||'direction',multi:extra.role==='must'});
  }
  return out;
}

function answerProblem(q,answer){
  if(q?.role==='reference'&&!compact(answer?.note))return 'Add your reference or a description.';
  if(!q||!answer||!Array.isArray(answer.ids)||!answer.ids.length)return 'Choose an answer to continue.';
  const picked=selected(q,answer);
  if(picked.length!==answer.ids.length||(!q.multi&&picked.length>1)||
    (picked.some(o=>o.exclusive)&&picked.length>1))return 'Please check these choices.';
  for(const opt of picked){
    if(opt.own && !strong(answer.custom)&& !/^[A-Z0-9]{2}$/.test(compact(answer.custom)))return 'Write a specific answer, or choose one of the suggestions.';
    if(opt.input && !compact(answer.fields?.[opt.id]))return 'Add the details for “'+opt.label+'” or deselect it.';
  }
  return '';
}
function pending(p){return questions(p).filter(q=>answerProblem(q,p.answers[q.id]))}
function valueOf(p,id){
  const q=questions(p).find(x=>x.id===id);
  return q&&p.answers[id]?choiceText(q,p.answers[id]):'';
}
function nextStep(p){
  p.step=pending(p)[0]?.id||'';p.stage=p.step?'ask':'review';
  return p;
}
function invalidatePrompt(p){
  if(p.customPrompt?.trim())p.previousManual=p.customPrompt;
  p.customPrompt='';
}
function setAnswer(p,q,a){
  const old=p.answers[q.id], changed=JSON.stringify(old)!==JSON.stringify(a);
  if(answerProblem(q,a))throw Error('An incomplete answer cannot be saved.');
  if(changed){
    const formerFollow=followUpsFor(p);
    if(q.id==='kind' && old && old.ids[0]!==a.ids[0]){
      const person=p.answers.people;
      p.answers=person&&(has(person,'own')||person.inferred)?{people:person}:{};
      p.extras=[];p.focus=null;p.suggestion=null;p.alternative=null;p.tests={};
    }
    if(['goal','scope','subject','people'].includes(q.id)&&old&&
        JSON.stringify([old.ids,old.custom])!==JSON.stringify([a.ids,a.custom])){
      // Refresh only the dependent fork. Keep the rest of the user's work.
      if(q.id==='scope')delete p.answers.subject;
      p.suggestion=null;p.alternative=null;
      p.focus=null;delete p.answers.focus;
    }
    if(q.id==='focus')p.focus=clone(q.focus);
    p.answers[q.id]=clone(a);
    const updated=followUpsFor(p);
    if(formerFollow.map(f=>f.key).join()!==updated.map(f=>f.key).join()){
      const byTopic=new Map(formerFollow.map(f=>[f.key,p.answers[f.id]]));
      for(const f of formerFollow)delete p.answers[f.id];
      for(const f of updated)if(byTopic.get(f.key))p.answers[f.id]=byTopic.get(f.key);
    }
    invalidatePrompt(p);
  }
  return p;
}
function resetIdea(p,idea){
  const base=newProject(idea);
  base.id=p.id;base.title=p.title;base.previousManual=p.customPrompt?.trim()?p.customPrompt:p.previousManual;
  if(kindOf(base)===kindOf(p) && kindOf(base)){
    for(const id of ['deliver','people','goal','limits','wish','proof']){
      if(p.answers[id]&&!p.answers[id].inferred)base.answers[id]=clone(p.answers[id]);
    }
    if(p.answers.must){
      const a=clone(p.answers.must);
      a.ids=a.ids.filter(id=>!id.startsWith('given'));
      if(a.ids.length)base.answers.must=a;
    }
  }
  return nextStep(base);
}
// Conservative checks for explicit, incompatible bounds. The user resolves them, not a score.
function conflicts(p){
  const qs=questions(p);
  const fragments=[{id:'idea',text:p.idea}];
  for(const q of qs) {
    const a=p.answers[q.id];if(!a)continue;
    if(has(a,'own')&&!a.inferred)fragments.push({id:q.id,text:a.custom});
    for(const o of selected(q,a))if(o.input)fragments.push({id:q.id,text:a.fields[o.id]||''});
    if(a.note)fragments.push({id:q.id,text:a.note});
  }
  const opts=[];
  const units=/\b(?:at least|minimum(?: of)?|min\.?|more than|over|at most|up to|no more than|maximum(?: of)?|max\.?|under|fewer than|less than|exactly|no fewer than|no less than)\s*:?\s*([£€$])?\s*(\d+(?:,\d{3})*(?:\.\d+)?)\s*(words?|pages?|minutes?|seconds?|slides?|hours?|characters?|days?|gb|mb|kg|dollars?|pounds?|euros?)?\b/gi;
  for(const {id,text} of fragments){
    for(const m of text.matchAll(units)){
      if(!m[1]&&!m[3])continue;
      let unit=m[1]||m[3].toLowerCase().replace(/s$/,'');
      unit=({pound:'£',dollar:'$',euro:'€'})[unit]||unit;
      const n=Number(m[2].replace(/,/g,''));
      const min=/^(?:at least|min|more than|over|exact|no fewer|no less)/i.test(m[0]);
      const strict=/^(?:more than|over|under|less than|fewer than)/i.test(m[0]);
      const item={id,unit,n,label:m[0],strict};
      opts.push({...item,min});
      if(/^exact/i.test(m[0]))opts.push({...item,min:false});
    }
  }
  const issues=[];
  for(const low of opts.filter(x=>x.min)){
    for(const high of opts.filter(x=>!x.min&&x.unit===low.unit)){
      if(low.n>high.n||((low.strict||high.strict)&&low.n===high.n)){
        const key=low.label+'|'+high.label;
        if(!issues.some(i=>i.key===key))issues.push({key,low,high});
      }
    }
  }
  return issues.filter(c=>!p.resolved?.[c.key]);
}
// A proposed test is visible on the review page before becoming part of the prompt.
// Tie overrides to the actual condition so an amended requirement cannot inherit a stale test.
function checksFor(p,q,a=p.answers[q.id]){
  const all=[];
  function add(condition,proposed){
    const key=JSON.stringify([q.id,condition,proposed]);
    all.push({key,condition,proposed,check:p.tests?.[key]||proposed});
  }
  if(!a)return all;
  if(q.id==='goal'){
    const chosen=selected(q,a)[0];
    if(chosen){
      const goal=optionValue(chosen,a);
      let check=chosen.test;
      if(!check&&kindOf(p)==='site'&&/get in touch|contact us|request a quote|send an enquiry/i.test(goal)){
        check=/project|portfolio|work|example/i.test(goal)?
          'Starting on the home page, find a relevant example of the work and then a way to make an enquiry. Check that the contact route works.':
          'Starting on the home page, find the contact details or enquiry form and check that the contact route works.';
      }
      add(goal,check||'Show how the result serves this audience in a realistic situation. Identify anything that needs human judgement.');
    }
  }
  if(q.id==='must'||q.role==='must'){
    for(const o of selected(q,a)){
      if(o.exclusive)continue;
      if(o.own){
        for(let condition of a.custom.split(/\n+/).map(s=>s.replace(/^\s*[-•]\s*/,'').trim()).filter(Boolean)){
          add(condition,compact(a.check)||'Compare the result directly with this condition. Flag anything that needs my judgement.');
        }
      }else add(o.label,o.test||'Check this condition against the proposed result.');
    }
  }
  return all;
}
function evidencePairs(p){
  return questions(p).filter(q=>q.id==='must'||q.role==='must').flatMap(q=>checksFor(p,q)).map(t=>[t.condition,t.check]);
}
const supplement={
  ambition:{name:'First version',question:'How much should the first version cover?',options:['The smallest useful version of the core idea','One complete user journey, including edge cases','The full scope in my original request'],role:'scope'},
  freedom:{name:'Creative freedom',question:'Where should the AI use its judgement?',options:['Choose the means, respecting my requirements','Follow the approach I specified closely','Ask before making a consequential choice','Show me two alternatives before proceeding'],role:'direction'},
  style:{name:'Look and feel',question:'Which direction feels closest?',options:['Quiet, restrained and precise','Bold, expressive and unexpected','Friendly, informal and approachable','Practical and deliberately plain'],role:'wish',ownLabel:'Describe a style or reference'},
  must:{name:'Further requirements',question:'What else would make you reject it?',hint:'Choose any additional conditions, or write your own and say how to check them.',options:['The result must work without the original conversation','It must be easy for me to revise','The work must identify every unverified assumption'],role:'must',ownLabel:'Add specific requirements'},
  pitfalls:{name:'What to avoid',question:'What must the AI avoid?',options:['Making decisions I have reserved for myself','Expanding the project beyond the requested scope','Replacing my examples with generic content'],role:'avoid',ownLabel:'Specify an exclusion'},
  reference:{name:'Point of reference',question:'What should the AI take from your example?',hint:'Choose what matters. Add the example or describe it before continuing.',options:['The tone and level of detail','The structure and pacing','The look and feel','The way the result works'],role:'reference'}
};
function extraFor(p,type,suggested){
  const s=clone(suggested?{...suggested,name:'Project detail',role:'direction'}:supplement[type]);
  s.id='more'+(p.additionalIndex=(p.additionalIndex||0)+1);
  if(s.role==='must')s.name='Further requirements';
  return s;
}
function ready(p){
  return strong(p.idea)&&!!kindOf(p)&&!pending(p).length&&!conflicts(p).length;
}
