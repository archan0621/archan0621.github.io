// Small, self-contained SVG diagrams. The samples below are illustrative.
const diagrams = (() => {
  const orange = '#ff8659', mint = '#a8e7d2', lilac = '#b9b1ff';
  const ink = '#191b1f', white='#f9f7f0';
  const n = x => +x.toFixed(2);
  const pt = ([x,y]) => n(x)+','+n(y);
  const path = (d, fill, stroke='none', width=1, extra='') =>
    `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" ${extra}/>`;
  const box = (x,y,w,h,fill,r=0) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
  const circle = (x,y,r,fill,extra='') =>
    `<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${fill}" ${extra}/>`;
  const label = (x,y,content,size,fill=white,anchor='start') =>
    `<text x="${x}" y="${y}" font-size="${size}" font-family="ui-monospace, Menlo, Consolas, monospace" fill="${fill}" text-anchor="${anchor}">${content}</text>`;
  const svg = body => `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 640 278" width="640" height="278">${body}</svg>`;
  const seq = (k, fn) => Array.from({length:k}, (_,i)=>fn(i));
  const line = p => 'M'+p.map(pt).join('L');

  const {sin,cos,exp,PI} = Math;

  // Project a height field into parallel rows. The same surface supports
  // the survey points, center line and edges of the road.
  function terrain(samples) {
    const hill = (x,z,a,b,w,d,h) => h*exp(-(((x-a)/w)**2+((z-b)/d)**2));
    const project = (x,z) => {
      const h = hill(x,z,134,44,114,96,111)+hill(x,z,292,-11,86,72,47)
        +hill(x,z,502,-25,119,52,56)+hill(x,z,452,200,100,69,89)
        +hill(x,z,632,167,74,68,53)+hill(x,z,-18,224,110,62,64)
        +7*cos((x+0.42*z)/40)+4*sin((x-z)/21);
      return [x, 86+z*.89-h*.83+12*sin(x/96+z/109)];
    };
    const layers=[];
    const row = j => seq(87, i => project(-110+i*10+j*1.94,j*5));
    let prev=row(0);
    for(let j=1;j<=57;j++){
      const next=row(j);
      let d='';
      for(let k=0;k<next.length;k++) d+='M'+pt(prev[k])+'L'+pt(next[k]);
      const shade = j%5===0 ? '#749489':'#46655f';
      layers.push(path(line(next)+'L840,400L-150,400Z','#1b2426',shade,.85));
      layers.push(path(d,'none','#354b48',.72));
      prev=next;
    }
    // Cubic segments create the tight bend between the two ridges.
    const points=[];
    for(const [p0,p1,p2,p3] of [
      [[29,177],[105,188],[132,97],[239,130]],
      [[239,130],[343,162],[398,102],[315,79]],
      [[315,79],[272,67],[306,34],[380,34]],
      [[380,34],[475,34],[496,66],[609,13]]
    ]){
      for(let i=0;i<50;i++){
        const t=i/50, u=1-t;
        const [x,z]=[0,1].map(k=>u**3*p0[k]+3*u*u*t*p1[k]+3*u*t*t*p2[k]+t**3*p3[k]);
        points.push(project(x,z));
      }
    }
    const d=line(points);
    const cover=`<defs>
      <linearGradient id="vertical" x2="0" y2="1">
        <stop offset="0" stop-color="${ink}"/><stop offset=".19" stop-color="${ink}" stop-opacity="0"/>
        <stop offset=".79" stop-color="${ink}" stop-opacity="0"/><stop offset="1" stop-color="${ink}"/>
      </linearGradient>
      <linearGradient id="horizontal"><stop stop-color="${ink}" stop-opacity=".83"/>
        <stop offset=".15" stop-color="${ink}" stop-opacity="0"/><stop offset=".85" stop-color="${ink}" stop-opacity="0"/>
        <stop offset="1" stop-color="${ink}" stop-opacity=".83"/></linearGradient>
    </defs>`;
    layers.push(cover,box(0,0,640,278,'url(#vertical)'),box(0,0,640,278,'url(#horizontal)'));
    if(samples){
      for(const [i,[x,y]] of points.entries()){
        if(i%3)continue;
        const angle = i+1<points.length?Math.atan2(points[i+1][1]-y,points[i+1][0]-x):0;
        for(let k=-1;k<=1;k+=2){
          const dist=k*(6+1.5*sin(i*7)+cos(i*3.4+k));
          layers.push(circle(x-sin(angle)*dist,y+cos(angle)*dist,2.25,orange));
        }
      }
    }else{
      const round='stroke-linecap="round" stroke-linejoin="round"';
      layers.push(path(d,'none','#101616',17,round),path(d,'none',orange,13,round),
        path(d,'none','#382e29',8,round),path(d,'none','#ffd1b8',1.65,'stroke-dasharray="7 6"'));
    }
    for(const [x,y] of [points[0],points.at(-1)]){
      layers.push(circle(x,y,10,'#14171a'),circle(x,y,7.5,white),circle(x,y,4,'#e96431'));
    }
    return svg(layers.join(''));
  }

  // One beat at each of 120, 60 and 150 bpm, as in Resona's section test.
  // Draw the peak envelope of the synthetic test bed, without audio playback.
  function audio(moved) {
    const gain = i => Math.max(0,Math.min(1,(i-1024)/28975,(81023-i)/23023));
    const sections = [
      ['A',0,22050,orange,'#372720'],
      ['B',22050,44100,mint,'#203330'],
      ['C',66150,17640,lilac,'#2b283e']
    ];
    const parts=[label(25,32,'44.1 kHz',16,'#c4c6cc'),label(615,32,'83,790 frames',16,white,'end')];
    let x=25;
    for (const index of moved?[1,2,0]:[0,1,2]) {
      const [key,start,length,color,base]=sections[index];
      const w=length*580/83790;
      parts.push(box(x,49,w,182,base,6),box(x,49,w,31,color,5),label(x+11,71,key,19,ink));
      const count=Math.round(w/4);
      let peaks='';
      for(let j=0;j<count;j++) {
        let peak=.01;
        const from=start+Math.floor(length*j/count)-1181;
        for(let i=from;i<start+Math.floor(length*(j+1)/count)-1181;i++)
          peak=Math.max(peak,Math.abs(i*37%257-128)/128*gain(i));
        peaks+='M'+n(x+(j+.5)*w/count)+','+n(155-peak*60)+'v'+n(peak*120);
      }
      parts.push(path(peaks,'none',color,2.55),label(x+2,256,length.toLocaleString('en-US'),16,color));
      x+=w+5;
    }
    return svg(parts.join(''));
  }

  // In the full-channel case, receiving the oldest message wakes a sender.
  function kernel(received) {
    const row=[path('M58 136H210M430 136H582','none','#51605f',2)];
    const chip = (x,name,state,color) => {
      row.push(box(x-56,91,112,90,'#2c2e34',10),label(x,126,name,19,white,'middle'),
        label(x,157,state,17,color,'middle'));
    };
    chip(77,'TX',received?'ready':'waiting',received?mint:orange);
    chip(563,'RX',received?'got 01':'ready',mint);
    row.push(path('M157 129l8 7-8 7M478 129l8 7-8 7','none',mint,2.5));
    for (let i=0;i<16;i++) {
      const theta=i*PI/8-PI/2, fill=i===0?(received?'#393c42':orange):mint;
      const x=320+108*cos(theta), y=136+108*sin(theta);
      row.push('<g transform="translate('+pt([x,y])+') rotate('+(i*22.5)+')">'+
        box(-16,-16,32,32,fill,5)+'</g>');
      if(i||!received) row.push(label(x,y+5.5,String(i+1).padStart(2,'0'),16,ink,'middle'));
    }
    row.push(label(320,131,received?'15/16':'16/16',32,white,'middle'),
      label(320,160,'FIFO',16,'#c2c3cc','middle'));
    return svg(row.join(''));
  }

  // Draw an isometric volume in depth order. The cut reveals interior blocks.
  function voxels(cut) {
    const layers=[];
    const grass=['#a8e7d2','#6eac98','#467d70'], sand=['#ffd4a5','#d6a777','#ab7958'];
    const soil=['#b6896b','#91654d','#684840'], stone=['#9598aa','#717589','#525364'];
    const sea=['#a6c1fb','#768dcd','#546bad'], wood=['#e8b685','#af7f5c','#96654b'];
    const leaf=['#bad786','#91bc76','#648f63'], top=['#ffb181','#ec804a','#bc5430'];
    const size=14, dx=15, dy=6.05, dz=12;
    const heights = (i,j) => Math.max(1,Math.round(4.35+.8*sin(i/3+j/4)+
      .93*cos(j/2.9)-3.6*exp(-(((i-8-1.5*cos(j/2))/1.62)**2))));
    const world = new Map();
    const set=(i,j,k,c)=>world.set([i,j,k].join(),c);
    for(let i=0;i<size;i++)for(let j=0;j<size;j++) {
      const h=heights(i,j);
      for(let k=0;k<Math.max(3,h);k++)
        set(i,j,k,k>=h?sea:k===h-1?(h===3?sand:grass):k<2?stone:soil);
    }
    for (const [i,j,c] of [[3,6,leaf],[4,2,top],[11,4,leaf],[3,10,top],[11,9,leaf]]) {
      const h=heights(i,j);
      if(h<3)continue;
      set(i,j,h,wood);set(i,j,h+1,wood);
      for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)
        if(!a||!b)set(i+a,j+b,h+2,c);
      set(i,j,h+3,c);
    }
    const has=(i,j,k)=>(!cut||i+j<15)&&world.has([i,j,k].join());
    const flat=(x,y)=>[[x,y-dy],[x+dx,y],[x,y+dy],[x-dx,y]];
    for(let sum=0;sum<2*size;sum++)for(let i=0;i<size;i++){
      const j=sum-i;
      for(let k=0;k<=10;k++){
        if(!has(i,j,k))continue;
        const [cap,left,right]=world.get([i,j,k].join());
        const x=320+(i-j)*dx, y=97+sum*dy-k*dz;
        const [a,b,c,d]=flat(x,y), [,f,g,h]=flat(x,y+dz);
        const face=(pts,color)=>path(line(pts)+'Z',color,color,.65);
        if(!has(i,j+1,k))layers.push(face([d,c,g,h],left));
        if(!has(i+1,j,k))layers.push(face([c,b,f,g],right));
        if(!has(i,j,k+1))layers.push(face([a,b,c,d],cap));
      }
    }
    return svg(layers.join(''));
  }
  return { terrain, audio, kernel, voxels };
})();
