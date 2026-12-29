(() => {
  const examples = [
    {
      draw: diagrams.terrain,
      title: ['Road reconstruction', '도로 복원'],
      actions: [['Show samples', '측정점 보기'], ['Show road', '도로 보기']],
      captions: [
        ['This winding road is a model. Switch to the sample points to see how they trace the two edges of the road.',
          '가상 지형 위에 만든 예시 도로입니다. 측정점 보기로 바꾸면 커브를 따라 도로 양쪽 경계가 어떻게 이어지는지 볼 수 있습니다.'],
        ['Each pair of dots marks the two sides of the road. Joining the points on each side gives the road its width through the bend.',
          '두 점이 한 쌍을 이뤄 도로 폭을 나타냅니다. 각 방향의 점을 이어 커브 안쪽과 바깥쪽의 경계를 만듭니다.']
      ]
    },
    {
      draw: diagrams.audio,
      title: ['Audio arrangement', '오디오 편집'],
      actions: [['Move A to end', 'A를 맨 뒤로'], ['Restore order', '순서 되돌리기']],
      captions: [
        ['Each section is one beat long. The tempos differ, so the three sections take up different numbers of audio frames.',
          '세 구간은 모두 한 박자입니다. 템포가 달라 같은 한 박자라도 필요한 오디오 프레임 수가 다릅니다.'],
        ['A now follows C. Each section keeps its exact frame count, so the total stays at 83,790 frames.',
          'A가 C 뒤로 이동했습니다. 각 구간의 프레임 수가 유지돼 전체 길이는 83,790프레임으로 같습니다.']
      ]
    },
    {
      draw: diagrams.kernel,
      title: ['Kernel messaging', '태스크 간 통신'],
      actions: [['Receive one', '하나 수신'], ['Reset queue', '처음으로']],
      captions: [
        ['All 16 slots are full. The sending task has to wait until the receiving task takes a message out of the queue.',
          '큐의 16칸이 모두 찼습니다. 받는 쪽에서 메시지를 꺼낼 때까지 보내는 태스크는 기다려야 합니다.'],
        ['The receiver took the oldest message, 01. A slot is free, so the kernel puts the waiting sender back in the ready queue.',
          '가장 오래된 메시지 01을 꺼냈습니다. 한 칸이 비면서 커널이 대기 중이던 송신 태스크를 실행 준비 큐에 다시 넣습니다.']
      ]
    },
    {
      draw: diagrams.voxels,
      title: ['Voxel terrain', '복셀 지형'],
      actions: [['Cut away', '단면 보기'], ['Restore terrain', '전체 보기']],
      captions: [
        ['This small world is built from blocks. Cut away the front half to see what lies under the water and sand.',
          '작은 블록을 쌓아 만든 예시 지형입니다. 앞쪽을 잘라 내면 물과 모래 아래의 블록까지 보입니다.'],
        ['The cut exposes faces that were hidden by neighboring blocks. A renderer can skip those faces while the blocks are still in place.',
          '이웃 블록에 가려져 있던 면이 드러났습니다. 블록이 맞닿아 있을 때는 렌더러가 이런 면을 그리지 않아도 됩니다.']
      ]
    }
  ];

  const find = selector => document.querySelector(selector);
  const language = find('#language');
  const options = [...document.querySelectorAll('.options button')];
  const copy = [...document.querySelectorAll('[data-ko]')].map(el => [el, el.textContent]);
  const change = find('#change');
  const graphic = find('#graphic');
  const states = [0,0,0,0];
  let active = 0, ko = false;

  function render() {
    const item = examples[active], state = states[active], lang = Number(ko);
    find('#figure-name').textContent = '0'+(active+1)+' / '+item.title[lang];
    find('#change span').textContent = item.actions[state][lang];
    find('#explanation').textContent = item.captions[state][lang];
    options.forEach((el,i) => el.setAttribute('aria-pressed', String(active===i)));
    const key = active+'-'+state;
    if (graphic.dataset.key !== key) {
      graphic.innerHTML = item.draw(Boolean(state));
      graphic.dataset.key = key;
    }
  }

  function translate() {
    document.documentElement.lang = ko ? 'ko' : 'en';
    document.title = ko ? '박종하 — 소프트웨어 엔지니어' : 'Jongha Park — Software Engineer';
    language.lang = ko ? 'en' : 'ko';
    language.textContent = ko ? 'English' : '한국어';
    find('nav').setAttribute('aria-label',ko?'포트폴리오':'Portfolio');
    find('.options').setAttribute('aria-label',ko?'프로젝트 도해':'Project diagrams');
    copy.forEach(([el,en]) => { el.textContent = ko ? el.dataset.ko : en; });
    render();
  }

  options.forEach((el,i) => el.addEventListener('click', () => {
    active = i;
    render();
  }));
  change.addEventListener('click', () => {
    states[active] = 1-states[active];
    render();
  });
  language.addEventListener('click', () => {
    ko = !ko;
    translate();
    try { localStorage.setItem('portfolio.lang',ko?'ko':'en'); } catch {}
    const url = new URL(location.href);
    if (url.searchParams.has('lang')) {
      url.searchParams.set('lang',ko?'ko':'en');
      history.replaceState(null,'',url);
    }
  });
  const requested = new URLSearchParams(location.search).get('lang');
  if (requested) ko = requested === 'ko';
  else try { ko = localStorage.getItem('portfolio.lang') === 'ko'; } catch {}
  translate();
})();
