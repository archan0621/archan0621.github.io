(() => {
  const one = selector => document.querySelector(selector);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const language = one('#language');
  const text = all('[data-ko]').map(node => [node,node.textContent]);
  const menu = all('nav a');
  const sections = menu.map(a => one(a.hash));
  const pref = new URLSearchParams(location.search).get('lang');
  let ko = pref === 'ko';
  if (!pref) {
    try { ko = localStorage.getItem('portfolio.lang') === 'ko'; } catch {}
  }

  // The illustrations use sample data. Each one is independent of the project websites.
  const captions = {
    kernel: [
      ['Receive a message','메시지 수신','16 slots are full. The sender waits.','16칸이 가득 차서 송신 태스크가 대기합니다.'],
      ['Reset queue','처음으로','Message 01 was received. The sender is ready again.','첫 메시지를 수신해 송신 태스크가 다시 실행 준비 상태가 됐습니다.']
    ],
    audio: [
      ['Move A to the end','A를 뒤로','Three beats at different tempos total 83,790 frames.','템포가 다른 세 박자를 합하면 83,790프레임입니다.'],
      ['Restore order','처음으로','Order B, C, A. The total stays at 83,790 frames.','B, C, A 순서로 옮겨도 전체 길이는 83,790프레임입니다.']
    ],
    terrain: [
      ['Show sample points','측정점 보기','An illustrative road across synthetic terrain.','가상 지형 위에 만든 예시 도로입니다.'],
      ['Show road','도로 보기','Paired sample points trace the edges of the bend.','측정점이 커브 양쪽의 경계를 따라 이어집니다.']
    ],
    voxels: [
      ['Reveal the layers','단면 보기','An isometric view of a block world.','블록으로 만든 지형의 전체 모습입니다.'],
      ['Restore terrain','전체 보기','The slice reveals hidden faces beneath the sand and water.','물과 모래 아래에 가려졌던 블록의 면이 보입니다.']
    ]
  };
  const plates = all('[data-draw]').map(el => {
    const key = el.dataset.draw;
    const button = el.querySelector('button');
    const drawing = el.querySelector('.drawing');
    const help = el.querySelector('.sr');
    const name = el.parentElement.querySelector('h3').textContent.trim();
    let state = 0;
    function describe() {
      const labels = captions[key][state];
      button.querySelector('span').textContent = labels[Number(ko)];
      help.textContent = name+' — '+labels[2+Number(ko)];
    }
    function draw() {
      drawing.innerHTML = diagrams[key](Boolean(state));
      describe();
      el.classList.add('live');
      button.hidden = false;
    }
    button.addEventListener('click', () => {state = 1-state; draw();});
    return {el,draw,describe};
  });

  function translate() {
    document.documentElement.lang = ko ? 'ko':'en';
    document.title = ko ? '박종하 — 백엔드 및 인프라 엔지니어':'Jongha Park — Backend & Infrastructure Engineer';
    language.lang = ko ? 'en':'ko';
    one('#language span').textContent = ko ? 'English':'한국어';
    one('nav').setAttribute('aria-label',ko?'목차':'Sections');
    text.forEach(([node,en])=>{node.textContent=ko?node.dataset.ko:en;});
    plates.forEach(item=>item.describe());
  }
  language.hidden = false;
  language.addEventListener('click',()=>{
    ko = !ko;
    translate();
    try {localStorage.setItem('portfolio.lang',ko?'ko':'en');} catch {}
    const url = new URL(location.href);
    if(url.searchParams.has('lang')) {
      url.searchParams.set('lang',ko?'ko':'en');
      history.replaceState(null,'',url);
    }
  });
  translate();

  function track() {
    let index = 0;
    sections.forEach((section,i)=>{
      if(section.getBoundingClientRect().top < window.innerHeight*.32)index=i;
    });
    if(window.scrollY+window.innerHeight>=document.documentElement.scrollHeight-3)index=sections.length-1;
    menu.forEach((a,i)=>{
      if(i===index)a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    });
  }
  let requested = false;
  function queueTrack() {
    if(requested)return;
    requested=true;
    requestAnimationFrame(()=>{track();requested=false;});
  }
  for(const evt of ['scroll','resize','load']) window.addEventListener(evt,queueTrack,{passive:true});
  document.addEventListener('toggle',queueTrack,true);
  language.addEventListener('click',queueTrack);
  track();

  const seoulTime = new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Seoul',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
  function clock() {
    const s=seoulTime.format(new Date());
    const [h,m]=s.split(':').map(Number);
    one('#kst').dateTime=s;
    one('#kst').textContent=s+' KST';
    one('#hour').setAttribute('transform','rotate('+(30*h+m/2)+' 10 10)');
    one('#minute').setAttribute('transform','rotate('+6*m+' 10 10)');
  }
  clock();
  setInterval(clock,15000);
  if(typeof diagrams!=='undefined')plates.forEach(item=>item.draw());
  queueTrack();
})();
