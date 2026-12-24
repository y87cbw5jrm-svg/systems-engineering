/* The drawings: the faces, an icon on its colour, and the line that joins the parts of a brief. The Agent
   harness, Meeting and Wicked Problems draw theirs the same way.

   The black face is Systems Engineering itself, which asks the questions. The three others look over the
   edge on the start page and smile when a brief is ready. They stand for nobody. */
const eyes=(dx,y,r,look)=>{
  const n=x=>Number(x.toFixed(1)),both=f=>f(24-dx)+f(24+dx);
  return `<g class="open"><g fill="#fff">${both(x=>`<circle cx="${n(x)}" cy="${y}" r="${r}"/>`)}</g><g class="pupils" fill="#0b0b0f" style="--x:${look}px">${both(x=>`<circle cx="${n(x)}" cy="${y}" r="${n(r*.52)}"/>`)}</g></g>`+
    `<g class="glad">${both(x=>`<path d="M${n(x-r*.8)} ${y+2}q${n(r*.8)} ${n(-r)} ${n(r*1.6)} 0"/>`)}</g>`;
};
const petals=Array.from({length:8},(_,i)=>`<circle cx="${(24+13.5*Math.sin(i*Math.PI/4)).toFixed(1)}" cy="${(24-13.5*Math.cos(i*Math.PI/4)).toFixed(1)}" r="7.6"/>`).join('');
/* Body, and where the eyes are: how far from the middle, how low, how big, and which way they look. */
const bodies=[
  ['<circle cx="24" cy="24" r="21" fill="#e9fb33"/>',6.8,22,6.2,1.8],
  [`<g fill="#ff8fe4"><circle cx="24" cy="24" r="14.5"/>${petals}</g>`,6.4,23,5.8,0],
  ['<path d="M24 10 40 37H8z" fill="#6ff08f" stroke="#6ff08f" stroke-width="11" stroke-linejoin="round"/>',5.8,29,5.4,-1.8]
];
const face=(body,dx,y,r,look,mood='')=>`<svg class="face ${mood}" viewBox="0 0 48 48" aria-hidden="true" focusable="false">${body}${eyes(dx,y,r,look)}</svg>`;
/** The app itself. mood: busy while it looks for a question. */
const me=(mood='')=>face('<circle cx="24" cy="24" r="21" fill="currentColor"/>',6.8,22,6.2,0,mood);
/** The three others, side by side. mood: happy when the brief is ready. */
const crew=(mood='')=>`<span class="crew" aria-hidden="true">${bodies.map(b=>face(...b,mood)).join('')}</span>`;

const svg=(k,size=20)=>`<svg class="i" aria-hidden="true" focusable="false" width="${size}" height="${size}" viewBox="0 0 24 24">${glyphs[k]||''}</svg>`;
/** An icon on its colour. tone: one of the five parts, or bad. done: with a tick. */
const tile=(icon,tone='',done=false)=>`<span class="tile ${tone}">${svg(icon)}${done?`<span class="tick">${svg('check',10)}</span>`:''}</span>`;
/** The line from the part before: down to every second one, and up again. */
const wire=(i,later)=>`<svg class="wire ${i%2?'down':'up'} ${later?'later':''}" viewBox="0 0 32 24" aria-hidden="true" focusable="false"><path d="${i%2?'M0 0h6a10 10 0 0 1 10 10v4a10 10 0 0 0 10 10h6':'M0 24h6a10 10 0 0 0 10-10v-4a10 10 0 0 1 10-10h6'}"/><circle cx="0" cy="${i%2?0:24}" r="4"/><circle cx="32" cy="${i%2?24:0}" r="4"/></svg>`;
