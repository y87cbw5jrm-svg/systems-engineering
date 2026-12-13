/* Each suggested requirement carries a proposed observation. The commissioner chooses it. */
const profiles = {
  site: {
    name: 'Website', icon:'globe', group:'Websites and landing pages',
    match:/\b(website|web\s?site|landing page|webpage|portfolio site|ecommerce|e-commerce|online shop|online store|web shop|blog site|homepage|microsite|site for|web page)\b/i,
    deliver:['A working website with source files','A clickable prototype','Page designs and finished copy','A site map and content plan'],
    people:['Potential customers or clients','Existing customers or members','People discovering my work','Colleagues or staff'],
    goal:[
      ['Get in touch or request a quote','A visitor can find the contact route and complete an enquiry.'],
      ['Book a service or event','A visitor can choose an available time and see what happens next.'],
      ['Find and buy a product','Trace the path from the catalogue to an order summary.'],
      ['Explore work or information','A first-time visitor can find a relevant example and explain what is offered.']
    ],
    needs:[
      ['Work well on phones and desktops','Check the main journey at narrow and wide screen widths.'],
      ['Keep all core actions keyboard-accessible','Complete the main journey using a keyboard and check the focus indicator.'],
      ['Use real content or clearly marked samples','Inspect names, prices, quotations and images for unsupported claims.'],
      ['Make the content easy for me to update','Show how to change one item without rebuilding the layout.']
    ],
    wants:['A simple route to the main action','A distinctive visual identity','Fast loading on slow connections','Easy maintenance after handover'],
    proof:['Walk through the main visitor journey','Show how it works on a phone and a desktop','Check the content against my source material','Give me a checklist to try with real visitors'],
    fork:['What should visitors encounter first?','The offer and a clear next step','A striking example of the work','A short explanation of who is behind it'],
    scope:['A portfolio or personal site','An online shop','A site for a local service','An information hub for a community']
  },
  app:{
    name:'Software',icon:'code',group:'Apps, software and automation',
    match:/\b(apps?|application|software|saas|webapp|extension|plug-?in|dashboard|automat(?:e|ion)|calculator|code|game|bot|api|python|tool|tracker|spreadsheet|script to|web tool|programme to|platform|portal|interface)\b/i,
    deliver:['Working software with source code','An interactive prototype','A feature specification and build plan','A change to an existing codebase'],
    people:['Me, for my own use','A small team inside my organisation','Paying customers','Anyone, including first-time users'],
    goal:[
      ['Complete a task with less effort','Show one typical task from the starting point to the intended result.'],
      ['Track progress or make a decision','Use representative data and check whether the intended decision is possible.'],
      ['Replace a manual process','Compare the result with a known case completed by hand.'],
      ['Collaborate or exchange information','Show what each participant can see and change in the main workflow.']
    ],
    needs:[
      ['Handle invalid or missing input gracefully','Try an incomplete entry and check that recovery is possible.'],
      ['Preserve work between sessions','Close and reopen the project and verify a saved change.'],
      ['Keep user data on the device','Check the storage design and any outbound data flow.'],
      ['Make the core task work on mobile','Try the complete workflow at a phone-sized viewport.']
    ],
    wants:['The fewest steps for the main task','A polished, consistent interface','Code that is easy to maintain','Flexibility to add features later'],
    proof:['Demonstrate the main workflow with an example','Run repeatable tests, including a failure case','Compare the result against a reference input and output','Provide a practical test plan for me to follow'],
    fork:['Where will people use it most often?','In a web browser on any device','On a phone, often on the move','At a desk with a larger screen','In a background process without a visual interface'],
    scope:['A personal productivity tool','A customer-facing service','A tool for a team','A game or interactive experience']
  },
  writing:{
    name:'Writing',icon:'edit',group:'Articles, stories and other writing',
    match:/\b(article|writing|blog post|editorial|copywriting|press release|newsletter|email|letter|story|novel|poem|poetry|essay|chapter|memoir|speech|feature on|book|copy for|white paper|reportage|piece about|screenplay|manuscript|cv|résumé)\b/i,
    deliver:['A complete, polished piece','A first draft I can revise','An outline and a sample opening','An edit of something I have written'],
    people:['General readers new to the subject','Readers who already know the subject','A specific community or group of subscribers','A client, editor or decision-maker'],
    goal:[
      ['Explain a subject clearly','A reader should be able to explain the central point accurately.'],
      ['Persuade readers to reconsider a view','Identify the argument, its evidence and the strongest objection.'],
      ['Tell a memorable story','Trace how an event or character changes from the opening to the close.'],
      ['Help someone act or decide','Check whether the intended action and any conditions are clear.']
    ],
    needs:[
      ['Support factual claims with verifiable sources','Trace each material claim to a source and flag gaps.'],
      ['Never invent quotations, scenes or people','Compare attributed material and observations with the evidence.'],
      ['Preserve my position and the meaning of my words','Compare the draft with the original argument and record material departures.'],
      ['Use contemporary British English','Check spelling, idiom and punctuation throughout.']
    ],
    wants:['Clarity and economy','Concrete detail and atmosphere','A distinctive personal voice','Nuance and a fair account of other views'],
    proof:['Check claims and attributions against the sources','Read for voice, rhythm and consistency','Compare it with an example I supply','Check what the intended reader can take away'],
    fork:['Which opening comes closest to your vision?','Begin with a concrete scene','Open with the central finding','Pose a question the piece will answer','Start with a personal observation'],
    scope:['A reported article','A personal essay','A story or script','A professional message']
  },
  visual:{
    name:'Visual design',icon:'palette',group:'Visual design and branding',
    match:/\b(logo|illustration|branding|brand identity|poster|flyer|graphic design|artwork|cover art|moodboard|mock-?up|presentation|slide deck|brochure|icon set|visual identity|photograph|image|infographic|packaging design|pitch deck|slides|wallpaper|banner|invitation)\b/i,
    deliver:['Finished artwork in usable files','A set of visual directions to choose from','A design system with example applications','An editable layout or template'],
    people:['People seeing the brand for the first time','Existing customers or followers','A particular client or internal team','Guests or participants at an event'],
    goal:[
      ['Make something immediately recognisable','Check whether the defining visual features survive at the intended size.'],
      ['Communicate one message at a glance','Ask what someone notices first, without giving them a hint.'],
      ['Create a particular atmosphere','Compare the result with the intended mood and any references.'],
      ['Explain a story or idea visually','Check the order of information and what a viewer can infer from it.']
    ],
    needs:[
      ['Keep essential information legible at its final size','Inspect an example at actual viewing size.'],
      ['Follow the supplied brand guidelines','Compare type, colour and placement with the supplied guide.'],
      ['Supply editable source files','Open the source and verify that the key elements can be changed.'],
      ['Use original or appropriately licensed assets','Record the origin and use rights of each external asset.']
    ],
    wants:['Restraint and generous space','Warmth and a handmade quality','Bold contrast and energy','An understated, timeless finish'],
    proof:['Show it in its intended setting','Compare with my visual references','Check technical dimensions and export files','Show variants at small and large sizes'],
    fork:['Where will the work be seen?','On screens and social media','In print or on a physical object','Across print and digital formats','On a large display or at a live event'],
    scope:['A logo and brand identity','An illustration or photograph','A poster or campaign asset','A presentation or publication']
  },
  research:{
    name:'Research',icon:'search',group:'Research and data analysis',
    match:/\b(research|analys(?:is|e)|analyz(?:e|ing)|dataset|compar(?:e|ison)|market study|literature review|evidence review|fact[- ]check|investigate|survey results|data science|systematic review|feasibility study|statistics)\b/i,
    deliver:['A concise research brief with sources','An in-depth report','A comparison table with a recommendation','A reproducible analysis with data and methods'],
    people:['Me, to inform a decision','A leadership or policy team','A technical or academic audience','Non-specialist readers'],
    goal:[
      ['Choose between alternatives','Apply a common basis of comparison and explain the trade-offs.'],
      ['Find out what the evidence supports','Separate well-supported findings from uncertainty.'],
      ['Test a hypothesis','Identify evidence both for and against the claim.'],
      ['Identify risks or opportunities','Relate each finding to a practical consequence.']
    ],
    needs:[
      ['Cite sources that can be checked','Open the cited sources where possible and check they support the claim.'],
      ['Distinguish observations from interpretation','Identify the evidence behind every major inference.'],
      ['Explain important limitations','State gaps, sample limits and where conclusions may change.'],
      ['Make calculations reproducible','Include inputs, units and the method for each key figure.']
    ],
    wants:['Depth of evidence','A concise decision-ready summary','A wide range of perspectives','Practical recommendations'],
    proof:['Audit the sources behind the conclusions','Reproduce the key calculation','Look for evidence that would reverse the conclusion','Show how the recommendation changes under different assumptions'],
    fork:['Which evidence should carry most weight?','Primary sources and original records','Peer-reviewed research','Recent figures and industry reports','The material I provide'],
    scope:['A market comparison','A review of a claim','An analysis of my own data','A literature review']
  },
  plan:{
    name:'Planning',icon:'calendar',group:'Plans, events and strategy',
    match:/\b(roadmap|itinerary|strategy|business plan|launch|checklist|meal plan|workout|holiday|project plan|marketing plan|wedding|trip|curriculum|course|workshop|event|campaign|schedule|training plan|travel plan|plan for|plan a|lesson plan)\b/i,
    deliver:['A step-by-step plan I can follow','A timetable with responsibilities','A proposal with estimated costs','A strategy with options and trade-offs'],
    people:['Me or my household','My team or collaborators','A client or sponsor','Participants, guests or customers'],
    goal:[
      ['Know exactly what to do next','Check that the first actions can be taken with the resources available.'],
      ['Coordinate people and deadlines','Trace each handover, deadline and dependency.'],
      ['Win approval for a proposal','Identify the decision, resources and commitments requested.'],
      ['Choose a feasible approach','Compare the options against the same constraints.']
    ],
    needs:[
      ['Make costs and assumptions explicit','Check the totals and identify unconfirmed prices.'],
      ['Account for dependencies and lead times','Verify the sequence against the available dates.'],
      ['Give each action a responsible person or role','Check there are no unassigned steps.'],
      ['Include a fallback for major risks','Identify an alternative if a critical step fails.']
    ],
    wants:['Low cost','The simplest workable plan','Flexibility if circumstances change','A memorable experience'],
    proof:['Walk through the first day or first step','Check the timeline against the limits','Reconcile all costs and quantities','Test what happens if a dependency fails'],
    fork:['How much of the plan should be fixed?','A schedule with specific dates and milestones','A sequence I can adapt to my own pace','A decision tree with alternatives for different situations'],
    scope:['A launch or campaign','A schedule for an event','A personal routine or trip','An operating plan for a team']
  },
  product:{
    name:'Physical design',icon:'box',group:'Products, spaces and physical design',
    match:/\b(physical product|prototype|product design|furniture|chair|bicycle|bike|table|interior|architecture|house|renovat\w*|kitchen|floor plan|packaging|hardware|mechanical|desk|industrial design|garden|device|toy|invention|cabinet|living room|wheelchair|skis|mobility aid|3d print)\b/i,
    deliver:['A product concept with sketches or diagrams','A design specification with dimensions','A prototype and testing plan','A comparison of possible designs'],
    people:['Me or someone I know','People using it regularly','People with specific access needs','The team making, installing or maintaining it'],
    goal:[
      ['Make a physical task easier','Observe the intended user performing the task in its setting.'],
      ['Fit a particular space or environment','Compare the critical dimensions and clearances.'],
      ['Create a particular look and feel','Compare the design with agreed references at the intended scale.'],
      ['Improve an existing product','Compare the new proposal to the existing one under the same conditions.']
    ],
    needs:[
      ['Accommodate the intended range of users','Check reach, adjustment and relevant dimensions against user data.'],
      ['Use materials suited to the environment','Relate each proposed material to its exposure and lifespan.'],
      ['Keep maintenance and repair practical','Walk through cleaning or replacing a part.'],
      ['Flag anything requiring specialist review','Separate design estimates from properties requiring physical tests or professional sign-off.']
    ],
    wants:['Ease of use','Durability and ease of repair','Economical manufacture','A distinctive form and finish'],
    proof:['Define a trial with intended users','Check dimensions against the available space','Compare with an existing product','Specify what a prototype must prove'],
    fork:['Which part of its life needs most attention?','Set-up and first use','Everyday use by the intended person','Making and distributing it','Repair, reuse and end of life'],
    scope:['An everyday product','A room or outdoor space','An accessibility aid','A new version of an existing object']
  },
  media:{
    name:'Audio and video',icon:'film',group:'Audio, film and video',
    match:/\b(video|podcast|animation|short film|documentary|reel|audio|song|soundtrack|music video|film|storyboard|youtube|tiktok)\b/i,
    deliver:['A finished media piece','A production-ready script','A storyboard or scene outline','A concept and production plan'],
    people:['An audience new to the subject','Existing followers','Clients or potential customers','A production team'],
    goal:[
      ['Tell a story','Follow the change between the opening and closing moments.'],
      ['Teach or demonstrate something','Check that the sequence is clear enough to follow.'],
      ['Promote an idea or offer','Identify the message and next step the audience should remember.'],
      ['Create a particular mood','Compare the visual or sound choices with the intended atmosphere.']
    ],
    needs:[
      ['Respect usage rights and credit sources','Check the source of each included asset.'],
      ['Make speech accessible with captions or a transcript','Compare text with the spoken material.'],
      ['Keep a consistent visual or audio identity','Review transitions for changes in style or level.'],
      ['Show where source material is missing','Identify any placeholder or missing asset before handover.']
    ],
    wants:['Strong pacing','A natural, intimate feel','High production polish','A memorable opening'],
    proof:['Check timing and format','Review the full sequence against the intended story','Compare with a reference example','Check playback in the intended setting'],
    fork:['How should it feel?','Quiet and observational','Energetic and fast-moving','Warm and conversational','Cinematic and carefully composed'],
    scope:['A short video','A podcast or spoken piece','A music project','An animated sequence']
  },
  other:{
    name:'Other project',icon:'shapes',group:'Something else',
    match:/$^/,
    deliver:['A finished piece of work','A draft or prototype I can test','A practical plan and instructions','Options with a recommendation'],
    people:['Me, for my own use','Someone specific I am helping','Colleagues or clients','A wider public audience'],
    goal:[
      ['Help someone do something','Show how someone would carry out the intended task.'],
      ['Explain something clearly','Check whether the intended audience can describe the central idea.'],
      ['Inform a decision','State the decision and the trade-offs it depends on.'],
      ['Create a particular experience','Compare the result with an example of the experience I have in mind.']
    ],
    needs:[
      ['Make the result usable without further explanation','Try the first action without relying on the conversation.'],
      ['Keep important claims traceable to evidence','Identify the sources or state what is uncertain.'],
      ['Make the work easy to modify','Demonstrate a typical change.'],
      ['Show assumptions and limitations','Mark what still needs to be checked.']
    ],
    wants:['Simplicity','Originality','Thoroughness','Ease of adaptation'],
    proof:['Demonstrate a realistic example','Compare it with a reference','Check each requirement with evidence','Give me a practical test to run'],
    fork:['What would bother you most about a first attempt?','It misses the point even if it is polished','It looks generic or impersonal','It is too complicated to use','It assumes facts I have not supplied'],
    scope:['Something to use myself','Something to publish or share','A decision I need to make','A solution to a recurring problem']
  }
};

// Additional questions for common situations, chosen by the project and the preceding answers.
const forks = [
 [/book(?:ing|ings| a (?:class|service|table|session))|appointment|reservations?|schedule a/i,'How should a booking be confirmed?','Confirm an available slot immediately','Send a request for the organiser to approve','Hand over to an existing booking service','Collect an enquiry and arrange a time later'],
 [/portfolio|showcase (?:my|our) work/i,'How should a visitor explore the work?','A curated selection of standout projects','A gallery with filters for different kinds of work','Detailed case studies showing process and results','One continuous story with a contact link'],
 [/wedding/i,'Which part of the wedding matters most here?','The guests’ experience and comfort','The couple’s personal story','A smooth schedule for everyone involved','Keeping costs predictable'],
 [/meal|recipe|nutrition|grocery|groceries/i,'What should shape the food choices?','Ingredients I already have','Simple preparation on busy days','Dietary needs and preferences','A manageable weekly shopping bill'],
 [/habit|journall?ing|daily track|workout|fitness/i,'What will make it easy to keep going?','A short daily check-in','A flexible weekly target','Progress I can see over time','Prompts at the right moment'],
 [/compare|comparison|alternatives/i,'What should happen if the options are close?','Present a shortlist and the trade-offs','Recommend one and explain the deciding factor','Identify what extra evidence would settle the choice'],
 [/launch|campaign/i,'Which moment deserves the most attention?','Reaching the right people before launch','Getting people to try it on launch day','Helping new users return afterwards','Learning from early feedback'],
 [/bakery|baker|restaurant|café|cafe|coffee shop/i,'What do customers most need to know?','What is available today and what it costs','Where to find us and when we open','How to order in advance','How our food or drinks are made'],
 [/lesson|teach|curriculum|course|learners|tutor/i,'What should learners be able to do afterwards?','Explain the main idea in their own words','Apply it to a new example independently','Complete a practical exercise','Recognise a common mistake and correct it'],
 [/budget|expense|money|finance|spending/i,'Which view is most useful for the decision?','A simple summary of the totals','An itemised breakdown with assumptions','A comparison of different scenarios','Changes over time with the reasons for them']
];
const samples=[
 ['globe','Portfolio website','I want a portfolio website for my architecture studio. It should show our residential projects and help homeowners get in touch.'],
 ['edit','Feature article','Write a feature article about the people keeping independent bookshops alive in British towns.'],
 ['calendar','Product launch','Plan the launch of a refillable water bottle for commuters on a limited budget.']
];

/* A type and a broad topic alone may leave the AI guessing what to make.
   Only short, unspecific commissions need this extra decision. Each row
   corresponds to one of the scope choices in its project profile. */
const subjects={
  app:[
    ['Which task should it make easier?','Plan my day and prioritise tasks','Track my spending against a budget','Record a habit and see changes over time','Keep notes and find them later'],
    ['What should a customer be able to do?','Book or change an appointment','Place an order and track it','Compare options before buying','Find help with a product'],
    ['What should the team do together?','Assign tasks and track progress','Plan shifts and arrange cover','Manage stock and orders','Collect and review proposals'],
    ['What should players do?','Solve a series of puzzles','Make choices that change a story','Manage limited resources','Test their timing and reflexes']
  ],
  site:[
    ['What should the portfolio show?','Photography or visual art','Design or architecture projects','Writing and published work','Software projects and demonstrations'],
    ['What will the shop sell?','Handmade goods in small batches','Digital downloads','Products available in different sizes or colours','Second-hand or one-off items'],
    ['Which service should the site present?','A practice that takes appointments','A tradesperson offering quotes','A restaurant or café','Classes or workshops'],
    ['What should the community find here?','Events and activities nearby','A directory of local services','News from a club or association','Guidance on a shared problem']
  ],
  writing:[
    ['What should the reporting explore?','A change in a local community','The people behind an unusual job','How a public decision affects everyday life','The evidence behind a popular claim'],
    ['What should the essay turn on?','An encounter that changed my mind','A place I remember differently now','A choice I still think about','A family custom and what it means to me'],
    ['Which premise interests you?','A stranger arrives with a difficult request','Two friends remember the same day differently','A discovery upsets an ordinary routine','Someone has one day to keep a promise'],
    ['What should the message accomplish?','Ask for a decision on a proposal','Explain a change to customers','Respond to a complaint','Introduce my work to a prospective client']
  ],
  plan:[
    ['What are you launching?','A physical product','An online service','A publication or creative project','A local business or community initiative'],
    ['What sort of event is it?','A wedding or celebration','A workshop or training day','A conference with several sessions','A community fundraiser'],
    ['What are we planning?','A trip with several stops','A weekly exercise routine','Meals and shopping for a week','A study schedule'],
    ['What should the team be able to do?','Onboard a new colleague','Handle incoming requests','Deliver a project by a fixed date','Coordinate work across shifts']
  ],
  visual:[
    ['Who needs the identity?','A local business or independent maker','A digital product or service','A cultural event or publication','A club or community organisation'],
    ['What should the image depict?','A person in their everyday setting','A landscape or street scene','A product being used','An abstract idea made visible'],
    ['What should people notice?','An upcoming event','A new product or service','A cause or public issue','An important instruction'],
    ['What should the layout present?','A pitch to potential backers','Results from a study','A portfolio of projects','A short practical guide']
  ],
  research:[
    ['What should we compare?','Products that solve the same problem','Suppliers of a service','Regions for a new venture','Different business models'],
    ['What sort of claim should we examine?','A product performance claim','A widely reported statistic','A proposed cause of a social change','A historical account'],
    ['What should the analysis uncover?','A trend over time','Differences between groups','The largest sources of cost or delay','Anomalies that need investigation'],
    ['Which issue should the review address?','How well an intervention works','Why studies disagree','How researchers measure the same outcome','Where evidence is still missing']
  ],
  product:[
    ['What should someone be able to do with it?','Store and retrieve small items','Carry belongings comfortably','Prepare or serve food','Work comfortably at a desk'],
    ['Which space are we designing?','A small kitchen','A home office','A shared living space','A garden or balcony'],
    ['Which activity needs better support?','Opening or gripping objects','Reaching stored items','Moving between rooms','Reading signs and finding the way'],
    ['What sort of object needs improving?','A piece of furniture','A hand-held everyday tool','A container or packaging','An item used for travel']
  ],
  media:[
    ['What should the video show?','How to do a practical task','A day in someone’s life','A product in use','The story of a particular place'],
    ['What should listeners hear?','An interview about an unusual job','A reported story about a community','Two people debating a decision','A short lesson for beginners'],
    ['What are we making the music for?','An opening theme for a programme','A scene in a film','A song for live performance','A quiet background for spoken narration'],
    ['What should the animation show?','How a mechanism works','How something changes over time','A character facing a small problem','A brand mark coming to life']
  ],
  other:[
    ['What do you need help with?','Organising my week','Making sense of my finances','Learning a skill','Keeping track of household tasks'],
    ['What are you sharing?','An explanation of how something works','A collection of my work','News of an event or change','A proposal for others to consider'],
    ['What do you need to decide?','Which product or service to buy','How to spend limited time or money','Whether to go ahead with a project','Which course of study to pursue'],
    ['What keeps happening?','Information goes missing','A handover causes delays','People repeat the same manual task','Decisions take too long']
  ]
};
function subjectFor(p){
  const a=p.answers.scope;
  if(!a||has(a,'own'))return null;
  const n=Number(a.ids[0]?.slice(1));
  return subjects[kindOf(p)]?.[n]||null;
}
