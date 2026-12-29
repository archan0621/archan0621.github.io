// A small procedural print for the margin. Each layer is drawn back to front.
function seoulPrint() {
  const out=[];
  let seed = 621;
  const rand = () => (seed=seed*16807%2147483647)/2147483647;
  const n = x => +x.toFixed(1);
  const path = (d, fill, more='') => out.push('<path fill="'+fill+'" d="'+d+'" '+more+'/>');
  const pen = (d, c, w=1, a=1) => path(d,'none','stroke="'+c+'" stroke-width="'+w+'" opacity="'+a+'"');
  const rect = (x,y,w,h,c) => out.push('<rect x="'+n(x)+'" y="'+n(y)+'" width="'+n(w)+'" height="'+n(h)+'" fill="'+c+'"/>');
  const navy='#153b78',ink='#103069', blue='#2253a0',air='#edf3fc';
  const rline = (x,y,w,dy=0) => 'M'+n(x)+' '+n(y)+'l'+n(w)+' '+n(dy);
  out.push('<defs><linearGradient id="water" x2="0" y2="1"><stop stop-color="#dce8fa"/><stop offset="1" stop-color="#91b7ee"/></linearGradient></defs>');
  out.push('<circle cx="436" cy="138" r="40" fill="#ffa481"/>');
  for (const [x,y,w] of [[-30,90,160],[90,73,85],[248,110,98],[334,142,115],[366,151,110],[388,145,34],[480,88,129],[516,64,114],[154,137,125]]) {
    for(let i=0;i<6;i++)rect(x+rand()*w*.6,y+rand()*6,w*(.07+rand()*.54),.38+rand()*.45,air);
    rect(x,y+w*.01,w,.8,'#ccdaf3');
  }
  for(const [x,y,w] of [[289,70,13],[311,63,9],[325,74,6],[66,132,9]]) {
    pen('M'+x+' '+y+'q'+w*.26+' 0 '+w*.5+' 2.8q'+w*.19+' -3 '+w*.54+' -4',navy,1.08);
  }
  function hills(points,color) {
    let d='M-1 310',last=points[0];
    for(const [x,y] of points.slice(1)){
      const steps=Math.ceil((x-last[0])/1.8);
      for(let j=0;j<steps;j++){
        const t=j/steps;
        d+='L'+n(last[0]+(x-last[0])*t)+' '+n(last[1]+(y-last[1])*t+(rand()-.5)*3+1.25*Math.sin((last[0]+j*1.8)*.32));
      }
      last=[x,y];
    }
    path(d+'L601 310Z',color);
  }
  hills([[-4,132],[37,157],[94,150],[216,181],[281,153],[320,165],[371,131],[394,151],[416,145],[440,166],[478,150],[505,116],[515,121],[526,109],[560,148],[606,123]],'#d1e0f6');
  hills([[-4,170],[51,139],[92,154],[208,182],[292,157],[316,165],[393,195],[467,160],[498,153],[516,163],[576,130],[610,153]],'#bacff0');
  hills([[-4,182],[89,195],[211,172],[274,197],[344,186],[422,198],[498,163],[544,175],[571,156],[608,153]],'#99bbea');

  // Namsan and the observation deck.
  const x=191;
  rect(x-.95,28,1.9,55,blue);
  for(let k=0;k<5;k++) rect(x-1.4,38+k*6,2.8,2.4,'#e87e65');
  path('M189 66h4l3 86h-10Z',navy);
  path('M188 99h2l-1 46h-2Z','#729be0');
  rect(x-5,70,10,3,blue);
  path('M178 78H204L201 96H181Z',navy);
  for (const y of [81,87,92])rect(x-11,y,22,1.4,'#87b5ed');
  for (const y of [77,84,96])rect(x-14,y,28,1.5,navy);
  for(const a of [162,170,213,222]) {
    const y=109+rand()*18;
    rect(a,y,1,156-y,blue);
    rect(a-2,y+10,5,1,navy);
    rect(a-1.5,141,3,12,blue);
  }
  rect(177,139,26,10,navy);
  hills([[-5,170],[55,184],[85,178],[109,160],[147,155],[167,144],[201,143],[222,150],[238,169],[280,184],[295,197],[370,225],[471,208],[609,192]],'#638fd0');
  hills([[-4,190],[39,176],[68,188],[95,181],[117,179],[145,162],[162,166],[199,180],[230,177],[258,193],[279,206],[367,237],[610,213]],'#4678be');

  // Draw each building as a facade, shadow wall and window pattern.
  function tower(x,base,w,h,c,side,glints) {
    const y=base-h, a=w*.7;
    if(rand()>.55)rect(x+w*.24,y-rand()*5,w*.46,6,side);
    rect(x,y,w,h,c);rect(x+a,y,w-a,h,side);
    if(h>36&&rand()>.46)rect(x+w*.18,y-8,.7,9,side);
    if(!glints)return;
    const freq=3+rand()*2;
    const isStrip=rand()>.47;
    let panes='';
    for(let v=y+3;v<base-1;v+=freq) {
      if(isStrip)panes+=rline(x+.7,v,a-1.3);
      else for(let i=x+1.4;i<x+a-1.5;i+=3.4)if(rand()>.38)panes+=rline(i,v,1.5);
    }
    pen(panes,glints,1.15,.66);
  }
  const blocks=(level,base,step,c,side,lights)=>{
    for(let i=-4;i<600;){
      const w=step*(.48+rand());
      tower(i,base,w,level*(.12+rand()*.86),c,side,lights);
      i+=w+rand()*2;
    }
  };
  blocks(51,240,9,'#82a7df','#6e95cf');
  for(const [xx,w,h] of [[27,24,56],[53,14,47],[126,14,34],[222,9,48],[280,19,56],[306,21,52],[345,12,34],[409,20,66],[437,15,54],[454,14,52],[501,22,78],[527,24,70],[552,15,41]]){
    tower(xx,248,w,h,'#759ed9','#507abc','#d8edff');
  }
  blocks(43,255,15,'#4d7bbf','#345faa','#b9dbff');
  for(const [xx,w,h] of [[-5,34,78],[32,19,50],[65,15,61],[86,18,44],[153,12,34],[183,19,50],[205,18,36],[355,18,51],[374,16,45],[467,20,51],[561,27,86],[592,17,93]]) {
    tower(xx,263,w,h,'#3567b0','#244e95','#a2c8f4');
  }
  blocks(24,268,16,'#29569d','#1d4585','#91bafa');
  hills([[-6,253],[82,263],[208,261],[259,267],[344,264],[465,264],[516,258],[560,262],[610,245]],navy);
  rect(0,271,600,119,'url(#water)');
  for(let i=0;i<410;i++){
    const y=rand()**1.55*108;
    const x=rand()*625-15;
    const c=rand();
    rect(x,272+y,2+rand()*((y/110)*34+10),rand()*.84+.3,c>.56?air:c>.13?'#7ea7de':'#5380b8');
  }
  // Steel trusses and piers across the river.
  for(let i=-1;i<7;i++){
    const x=i*104+18;
    path('M'+x+' 301h14l-3 8v10h-8v-10Z',navy);
    rect(x+1,318,12,3,navy);
    let d='M'+(x+7)+' 301q52 -47 104 0';
    pen(d,ink,2.5);
    for(let j=0;j<=16;j++){
      const t=j/16, h=94*t*(1-t);
      pen(rline(x+7+104*t,301,0,-h),ink,.92);
    }
    for(let j=0;j<4;j++) {
      const a=x+j*26;
      pen('M'+a+' 300v-12h4',navy,1);
    }
    for(let j=0;j<6;j++) rect(x+rand()*12-2,322+rand()*19,rand()*12+3,.9,'#6694d2');
  }
  rect(0,299,600,4.8,ink);
  rect(0,298,600,.87,'#608ed3');
  for(let i=0;i<10;i++)rect(rand()*613,296,5+rand()*3,2.5,blue);
  for(let i=0;i<40;i++)rect(401+rand()*63,305+rand()*76,rand()*26+2,.9,'#ffead5');
  hillsBank();
  function hillsBank(){
    path('M0 340L53 357L95 364L180 380H0ZM600 352L519 367L430 380H600Z',ink);
    for(const [x,y,r] of [[0,335,26],[29,348,17],[60,359,15],[84,362,11],[110,375,14],[137,377,7],[583,359,21],[559,362,14],[524,374,13],[495,378,11],[605,335,25]]) {
      for(let j=0;j<18;j++)out.push('<circle cx="'+n(x+r*(rand()-.5)*1.78)+'" cy="'+n(y+r*(rand()-.5))+'" r="'+n((.26+rand()*.46)*r)+'" fill="'+ink+'"/>');
    }
  }
  return out.join('');
}
document.querySelector('#seoul').innerHTML=seoulPrint();
