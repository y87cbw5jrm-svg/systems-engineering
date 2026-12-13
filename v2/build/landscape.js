/* Original illustration for Systems Engineering. Coordinates are in the design's 1600 x 560 artboard. */
function paint(width=1600, height=560, mobile=false){
 const scale=mobile?2.4:2, c=document.createElement('canvas'), W=c.width=width*scale,H=c.height=height*scale;
 const ctx=c.getContext('2d',{alpha:false,willReadFrequently:true});ctx.scale(scale,scale);
 const p=width/1600, u=height/560, paper='#faf9f4';
 let seed=13459;
 const r=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/4294967296};
 const ran=(min,max)=>min+(max-min)*r();
 const table=Array.from({length:65536},()=>r()-.5);
 const wave=x=>{let i=Math.floor(x), d=x-i;d=d*d*(3-2*d);return table[i&65535]*(1-d)+table[(i+1)&65535]*d};
 const n=(x,size=60,h=6,rough=.52)=>{let v=0,a=1;for(let i=0;i<h;i++){v+=a*wave(x/size+37*i);size/=2;a*=rough}return v};
 const blend=(a,b,f)=>{let v=[1,3,5].map(i=>parseInt(a.slice(i,i+2),16)*(1-f)+parseInt(b.slice(i,i+2),16)*f);return '#'+v.map(x=>Math.max(0,Math.min(255,Math.round(x))).toString(16).padStart(2,'0')).join('')};
 const poly=(ps,col,alpha=1)=>{ctx.beginPath();for(let [x,y] of ps)ctx.lineTo(x,y);ctx.closePath();ctx.fillStyle=col;ctx.globalAlpha=alpha;ctx.fill()};
 const curve=(a,b,c1,col,sw=1,opacity=1)=>{ctx.globalAlpha=opacity;ctx.beginPath();ctx.strokeStyle=col;ctx.lineWidth=sw;ctx.moveTo(...a);ctx.quadraticCurveTo(...b,...c1);ctx.stroke()};
 const line=(x,y,len,col,sz=1,op=1,dy=0)=>{ctx.beginPath();ctx.globalAlpha=op;ctx.strokeStyle=col;ctx.lineWidth=sz;ctx.moveTo(x,y);ctx.lineTo(x+len,y+dy);ctx.stroke()};
 const wash=(y1,y2,c1,c2)=>{let g=ctx.createLinearGradient(0,y1,0,y2);g.addColorStop(0,c1);g.addColorStop(1,c2);return g};
 ctx.fillStyle=paper;ctx.fillRect(0,0,width,height);
 let sunX=mobile?width*.799:1320*p,sunY=mobile?172*u:150*u,sunR=mobile?40:48;
 let halo=ctx.createRadialGradient(sunX,sunY,sunR/2,sunX,sunY,width*.34);
 halo.addColorStop(0,'#f9edcf');halo.addColorStop(1,paper);
 ctx.fillStyle=halo;ctx.fillRect(0,0,width,height);
 ctx.fillStyle=wash(sunY-sunR,sunY+sunR,'#edab70','#efba85');
 ctx.beginPath();ctx.arc(sunX,sunY,sunR,0,Math.PI*2);ctx.fill();
 function mist(cx,y,l,h,opacity){
  for(let i=0;i<80;i++){
   let x=cx+ran(-l/2,l/2);
   let yy=y+(n(x,30,4)+ran(-.28,.6))*h*Math.pow(1-Math.abs(x-cx)/l*2,.6);
   line(x,yy,ran(7,50),paper,ran(.22,1.9),ran(.05,.4)*opacity,ran(-.13,.13))
  }
 }
 mist(sunX+10,sunY+sunR*.42,4*sunR,7,1);
 mist(sunX-53,sunY+sunR*.78,4*sunR,8,.95);
 mist(sunX-83,sunY+sunR*.91,5*sunR,8,.85);
 function bird(x,y,s,tilt){
  ctx.save();ctx.translate(x,y);ctx.rotate(tilt);
  let dark='#445e52';
  poly([[-s,1.2],[-s*.52,0],[-s*.3,.4],[0,s*.23],[s*.48,-s*.13],[s,-s*.19],[s*.42,0],[0,s*.39],[-s*.4,1.4]],dark,.89);
  ctx.restore()
 }
 let bx=mobile?width*.17:244,by=mobile?115:100;
 bird(bx,by,9,-.08);bird(bx+33,by-19,7,.25);bird(bx+66,by+3,5,.06);
 if(!mobile){bird(bx-34,by-24,5.5,.07);bird(bx+78,by-29,4.6,-.14)}
 const horizon=365*u;
 function interp(pos,x){
   let i=1;while(i<pos.length-1 && x>pos[i][0])i++;
   let [x0,y0]=pos[i-1],[x1,y1]=pos[i];return y0+(y1-y0)*(x-x0)/(x1-x0)
 }
 function pine(x,y,h,col,fat=1){
  if(h<3) {line(x,y,0,col,.8,1,-h);return}
  let lean=ran(-.038,.038)*h,tipX=x+lean,tipY=y-h;
  let hw=h*ran(.10,.19)*fat, foot=ran(.8,.98);
  let trunk=Math.max(.35,h*ran(.008,.015));
  poly([[x-trunk,y],[tipX,tipY],[x+trunk,y]],col);
  for(let dir of [-1,1]){
    let z=.025;
    while(z<foot){
      let len=hw*dir*Math.pow(z,.82)*ran(.4,1.23);
      let X=tipX-lean*z,Y=tipY+h*z;
      let down=Math.abs(len)*ran(.32,.82)+1, depth=h*ran(.022,.059);
      let points=[[X-dir*.5,Y-depth*.8],[X+len*.5,Y+down*.62],[X+len,Y+down]];
      for(let j=7;j>=0;j--){
        let ratio=(j+ran(.05,1))/8;
        points.push([X+len*ratio,Y+ratio*down+depth*ran(.11,1.45)]);
      }
      points.push([X-dir*.5,Y+depth]);
      poly(points,col);
      if(h>42) {
       for(let j=0;j<4;j++) {
        let t=ran(.25,1), xx=X+len*t,yy=Y+down*t;
        line(xx,yy,len*ran(.01,.21),col,ran(.28,.65),.9,ran(-1,2))
       }
      }
      z+=ran(.013,.035)+(h<45?.021:0)
    }
  }
 }
 function hill(pos,col,lower,amp,idx,tree=0,hatch=0,rough=.56,base=horizon) {
  let a=pos[0][0]*p,b=pos.at(-1)[0]*p;
  let roof=x=>interp(pos,x/p)*u+amp*u*(n(x+idx*790,p*74,8,rough)+ran(-.018,.018));
  let pts=[];for(let x=a;x<=b;x+=.45)pts.push([x,roof(x)]);
  let top=Math.min(...pos.map(z=>z[1]))*u;
  let grad=wash(top,base,col,lower);
  poly([[a,base+1],...pts,[b,base+1]],grad)
  ctx.save();ctx.clip();
  if(hatch){
   for(let j=0;j<(b-a)*2.1;j++){
    let x=ran(a,b),y=roof(x)+ran(0,160);
    let dir=n(x+idx*90,80,3);
    let dl=ran(15,100);
    let shade=n(x+y*.76+idx*243,50,5)>-.08;
    curve([x,y],[x+dl*dir,y+dl*.37],[x+dl*(dir-.45),y+dl],shade?paper:'#224432',ran(.25,1),ran(.025,hatch));
   }
  }
  ctx.restore()
  if(tree){
   for(let x=a;x<b;x+=ran(.48,Math.max(1.4,tree*.105))){
    let y=roof(x)+tree*.135, h=tree*ran(.3,1.22)*(.87+wave(x/34+idx*300)*.85);
    let tcol=blend(col,lower,Math.min(1,Math.max(0,(y-top)/(base-top)+ran(-.2,.08))));
    pine(x,y,h,tcol,1.08)
   }
  }
 }
 hill([[0,184],[100,208],[195,166],[258,205],[308,197],[445,280],[536,259],[689,329],[782,303],[840,325],[971,277],[1000,292],[1091,235],[1129,266],[1206,218],[1257,248],[1341,216],[1393,226],[1572,116],[1600,145]],'#d9dfd4','#f3f1e4',30,1,0,.2)
 hill([[0,147],[108,214],[156,210],[195,243],[283,231],[431,309],[474,299],[548,333],[612,299],[741,342],[826,307],[902,336],[1008,303],[1108,309],[1185,276],[1259,285],[1400,206],[1530,184],[1600,130]],'#bccdbc','#e1e6d9',28,2,1.7,.14)
 hill([[0,173],[90,222],[198,264],[265,289],[323,271],[405,295],[478,328],[548,325],[589,340],[690,354],[743,343],[792,360],[917,341],[987,356],[1158,294],[1228,305],[1335,277],[1417,241],[1600,228]],'#a2b9a9','#d3e1d3',24,3,4,.09)
 hill([[0,221],[68,230],[148,283],[214,285],[284,315],[358,319],[445,347],[562,344],[670,365],[720,370],[848,366],[950,353],[1038,350],[1100,333],[1180,340],[1300,300],[1350,269],[1600,210]],'#759989','#c0d3c4',17,4,8,.08)
 let water=wash(horizon,height,'#e1e6da','#b1cbbf')
 ctx.globalAlpha=1;ctx.fillStyle=water;ctx.fillRect(0,horizon,width,height-horizon);
 const btm=height;
 function reflection(y0,h=80,amp=150,count=2500,colour=paper){
   for(let j=0;j<count;j++){
    let x=ran(0,width), v=Math.pow(r(),1.24),y=y0+v*h;
    let streak=ran(.1,2)+v*ran(4,amp);
    let alpha=r()*.63;
    line(x,y,streak,colour,ran(.25,1.3),alpha,ran(-.3,.3))
   }
 }
 reflection(horizon,height-horizon,78,3400);
 reflection(horizon,height-horizon,23,2600,'#92b5a7');
 function shore(pos,idx,col,dark,trees,extra,mt=0){
  let a=pos[0][0]*p,b=pos.at(-1)[0]*p;
  let top=x=>interp(pos,x/p)*u+n(x+idx*472,84*p,7,.56)*mt*u;
  let edge=pos[0][1]>pos.at(-1)[1]?a:b;
  let y0=top(edge)
  ctx.save();ctx.beginPath();ctx.rect(a,0,b-a,y0);ctx.clip();
  let points=[[a,y0]];for(let x=a;x<b;x+=.8)points.push([x,top(x)]);
  points.push([b,y0]);poly(points,col)
  for(let x=a;x<=b;x+=ran(.4,Math.max(.91,trees*.09))){
   let y=top(x),f=Math.pow(Math.min(1,Math.abs((edge-x)/(b-a))*1.6),.5)
   let h=trees*(.12+f)*ran(.3,1.35)*(.85+wave(x/30)*.7);
   pine(x,y+trees*.13*f,h,blend(col,dark,ran(.15,.55)));
  }
  for(let n=0;n<extra;n++){
    let x=ran(a,b),y=top(x)+ran(.08,1.04)*(y0-top(x));
    if(y<y0)pine(x,y,Math.min(Math.max(4,(y0-top(x))*.6),ran(trees*.28,trees*1.1)),blend(col,dark,ran(0,1)));
  }
  ctx.restore();
  for(let j=0;j<(b-a)*1.3;j++){
    let x=ran(a,b),y=y0+ran(0,1)**2*Math.max(0,(y0-top(x))*.53);
    line(x,y,ran(1,34),col,ran(.28,1.7),ran(.08,.51),ran(-.3,.3))
  }
  line(a,y0,b-a,dark,.72,.68);
 }
 shore([[0,260],[132,291],[205,329],[263,316],[345,339],[413,338],[513,360],[647,374]],1,'#93b09e','#799889',12,1800,10);
 shore([[959,377],[1017,370],[1100,366],[1271,312],[1338,324],[1445,262],[1600,179]],2,'#83a293','#688d7e',15,1800,16);
 shore([[0,250],[58,276],[154,330],[222,339],[293,376],[345,367],[424,382],[500,404]],3,'#628b7a','#547969',21,1200,12);
 shore([[1140,413],[1208,395],[1336,370],[1380,354],[1421,365],[1542,297],[1600,241]],4,'#598170','#416c5d',24,1300,14);
 function sail(cx,y,h){
   for(let i=0;i<110;i++){
    let dy=ran(1,h)*r(),xx=cx+ran(-h*.2,h*.2)*(1-dy/h);
    line(xx+ran(-2.8,2.8),y+dy,ran(1,7),r()>.39?'#fffcef':'#bf6d41',ran(.3,1),.59)
   }
   line(cx,y,0,'#454d40',.94,1,-h)
   poly([[cx+1.6,y-h*.96],[cx+1.7,y-h*.2],[cx+h*.38,y-h*.2]],'#fffcef');
   poly([[cx-1.6,y-h*.82],[cx-1.6,y-h*.2],[cx-h*.28,y-h*.2]],'#c46539');
   poly([[cx-.39*h,y-.129*h],[cx+.43*h,y-.129*h],[cx+.31*h,y-1],[cx-.29*h,y]],'#264e42');
   line(cx-1,y-h, -9,'#b05638',2,.95,1.75);
   line(cx-h*.35,y,h*.71,paper,1.3,.98)
 }
 sail(mobile?width*.544:900,436*u,mobile?46:50);
 shore([[0,293],[70,326],[191,405],[279,422],[327,452]],5,'#346854','#255649',47,370,9);
 shore([[1289,474],[1360,437],[1429,427],[1541,385],[1600,321]],6,'#396954','#245444',43,400,9);
 function front(pos,idx,col,dark,height,count){
   let a=pos[0][0]*p,b=pos.at(-1)[0]*p;
   let ground=x=>interp(pos,x/p)*u+n(x+idx*256,36*p,6,.6)*12;
   let pts=[[a,btm+20]];
   for(let x=a;x<=b;x+=.6)pts.push([x,ground(x)]);
   poly([...pts,[b,btm+20]],col);
   for(let j=0;j<count;j++){
     let x=ran(a,b), y=ground(x)+ran(0,30),level=Math.min(1,(btm+5-y)/(120*u));
     if(level<0)continue;
     let h=ran(5,height*level);
     pine(x,y,h,blend(col,dark,ran(.18,1)),ran(.6,1.18))
   }
 }
 front([[0,376],[72,420],[149,472],[207,493],[260,523],[347,538],[440,575]],1,'#2a584b','#17483a',94,225)
 front([[1170,572],[1321,543],[1356,506],[1441,503],[1492,469],[1600,412]],2,'#285749','#184a3f',95,213)
 for(let [x,y,s] of [[-3,526,318],[31,523,241],[56,511,309],[94,520,165],[124,520,214],[159,538,139],[177,549,160],[221,555,130],[300,590,96],[1577,545,267],[1527,534,186],[1546,524,228],[1479,528,130],[1436,537,174],[1412,544,85],[1376,562,108],[1289,581,78]]){
    pine(x*p,y*u,s*u*(mobile?.72:1),r()>.5?'#173f35':'#1c483c',.84)
 }
 front([[0,459],[84,470],[165,538],[259,557],[472,592]],3,'#163e34','#103c35',62,176)
 front([[1037,602],[1271,550],[1337,532],[1370,553],[1504,497],[1600,452]],4,'#1c4538','#143d31',68,154)
 ctx.globalAlpha=1;
 let pixels=ctx.getImageData(0,0,W,H),buf=pixels.data;
 for(let y=0;y<H;y++){
   let f=Math.min(1,y/(H*.22));
   for(let x=0;x<W;x++){
     let i=(y*W+x)*4;
     let intensity=(1-buf[i]/255);
     let grain=(r()+r()+r()-1.5)*(8+intensity*22);
     let patch=wave(x/30+370*~~(y/44))*(.5+intensity*2);
     let tint=f*(grain+patch);
     for(let k=0;k<3;k++)buf[i+k]+=tint;
   }
 }
 ctx.putImageData(pixels,0,0);return c.toDataURL('image/webp',.94).split(',')[1];
}
