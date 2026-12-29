/* Core navigation, the film, the village and the real application captures.
 * All demonstration records are local test fixtures. No analytics or location access. */
(() => {
  'use strict';
  const $ = (selector, parent = document) => parent.querySelector(selector);
  const $$ = (selector, parent = document) => Array.from(parent.querySelectorAll(selector));
  const by = id => document.getElementById(id);
  const pressed = (button, value) => button.setAttribute('aria-pressed', String(value));
  const glyph = (button, name, label) => {
    $('use', button).setAttribute('href', '#i-' + name);
    if (label) {
      button.setAttribute('aria-label', label);
      button.title = label;
    }
  };
  const small = matchMedia('(max-width: 839px)');
  const portraitArt = matchMedia('(max-width: 559px), (max-width: 839px) and (min-height: 546px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const onChange = (media, fn) => media.addEventListener ? media.addEventListener('change', fn) : media.addListener(fn);
  const constrained = () => navigator.connection?.saveData || /(^|-)2g$/.test(navigator.connection?.effectiveType || '');
  let dismissNote;
  function remind(message) {
    const notice = by('notice');
    clearTimeout(dismissNote);
    notice.textContent = message;
    dismissNote = setTimeout(() => { notice.textContent = ''; }, 4200);
  }
  const bar = by('mast'), menu = by('menu'), nav = by('nav');
  const navLinks = $$('a', nav).map(a => [a, $(a.hash)]);
  function expandNav(value) {
    bar.classList.toggle('expanded', value);
    menu.setAttribute('aria-expanded', String(value));
    glyph(menu, value ? 'close' : 'menu', value ? '메뉴 닫기' : '메뉴 열기');
  }
  menu.addEventListener('click', () => {
    const open = !bar.classList.contains('expanded');
    expandNav(open);
    if (open) navLinks[0][0].focus({preventScroll:true});
  });
  document.addEventListener('click', event => {
    if (bar.classList.contains('expanded') && !menu.contains(event.target)) expandNav(false);
  });
  document.addEventListener('focusin', e => {
    if (!bar.contains(e.target) && bar.classList.contains('expanded')) expandNav(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && bar.classList.contains('expanded')) {
      expandNav(false);
      menu.focus({preventScroll:true});
    }
  });
  const hero = by('start');
  let queued = false, heroVisible = true, townVisible = false;
  function measure() {
    queued = false;
    const h = bar.offsetHeight;
    const hor = window.scrollY || 0;
    bar.classList.toggle('elevated', hor > 30);
    const nextHero = hero.getBoundingClientRect().bottom > h + 22;
    let nextTown = false;
    for (const [a, part] of navLinks) {
      const r = part.getBoundingClientRect();
      const chosen = r.top <= h + 82 && r.bottom > h + 82;
      if (chosen) a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
      if (part.id === 'town') nextTown = r.top < window.innerHeight && r.bottom > h;
    }
    if (nextHero !== heroVisible || nextTown !== townVisible) {
      heroVisible = nextHero; townVisible = nextTown;
      syncMedia();
    }
  }
  const schedule = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(measure);
  };
  const video = by('greeting'), motion = by('motion'), sound = by('sound');
  const story = by('story'), inside = by('inside'), clip = by('clip');
  let ready = false, playing = !reduced.matches && !constrained();
  let night = false, skyRequest = 0, enabled = false;
  let roomTone, cue;
  const suspended = () => document.hidden || !!$('dialog[open]');
  function sourceForHero() {
    return portraitArt.matches ? 'wood/hello-phone.mp4' : 'wood/hello.mp4';
  }
  // The static host sends full media files for range requests. Keep each of
  // the two short muted loops locally after it is first needed so a loop or
  // a second rotation does not cause a new media request. Leave the initial
  // still visible until playback starts. No fetch in reduced/data saver mode.
  const loops=new Map();
  function cachedLoop(path) {
    if (loops.has(path)) return loops.get(path);
    if (typeof fetch!=='function' || typeof URL.createObjectURL!=='function') return path;
    loops.set(path,null);
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),15000);
    fetch(path,{signal:controller.signal})
      .then(response=>{
        if (!response.ok) throw Error('loop');
        return response.blob();
      })
      .then(media=>{
        if (!media.size || !media.type.startsWith('video/mp4')) throw Error('type');
        if (loops.has(path)) loops.set(path,URL.createObjectURL(media));
      })
      .catch(()=>{ if (loops.has(path)) loops.set(path,path); })
      .finally(()=>{
        clearTimeout(timeout);
        if (loops.has(path) && path===sourceForHero()) syncMedia();
      });
    return null;
  }
  function showMotion() {
    const loading = playing && loops.get(sourceForHero())===null;
    const active = loading || (!video.paused && !video.ended);
    glyph(motion, active ? 'pause' : 'play', active ? '인사 동작 멈추기' : '인사 동작 재생');
    motion.hidden = night;
  }
  function setSound(on) {
    enabled = on;
    pressed(sound, on);
    glyph(sound, on ? 'sound' : 'mute');
    sound.title = on ? '숲소리 끄기' : '숲소리 켜기';
  }
  function hush() {
    roomTone?.pause();
    cue?.pause();
  }
  function soundscape() {
    if (!enabled || suspended() || (!heroVisible && !townVisible)) { hush(); return; }
    const track = night ? 'listen/dusk.mp3' : 'listen/grove.mp3';
    if (!roomTone || roomTone.getAttribute('src') !== track) {
      roomTone?.pause();
      roomTone = new Audio(track);
      roomTone.loop = true;
      roomTone.volume = .29;
    }
    const thisTrack = roomTone;
    if (thisTrack.paused) thisTrack.play().catch(error => {
      if (error.name === 'AbortError' || thisTrack !== roomTone || !enabled) return;
      setSound(false);
      remind('숲소리를 켜려면 소리 버튼을 다시 눌러 주세요.');
    });
  }
  function effect(name) {
    cue?.pause();
    if (!enabled || !name || suspended()) return;
    cue = new Audio('listen/' + name + '.mp3');
    cue.volume = .34;
    cue.play().catch(() => {});
  }
  function syncMedia() {
    if (!ready) return;
    if (!heroVisible || !playing || night || suspended()) video.pause();
    else {
      const path = cachedLoop(sourceForHero());
      if (video.getAttribute('src') !== path) {
        video.classList.remove('on');
        video.pause();
        video.muted = true;
        if (path) video.src = path;
      }
      if (path && video.paused) video.play().catch(e => {
        if (e.name !== 'AbortError' && video.paused && video.getAttribute('src')===path) {
          playing = false;
          showMotion();
        }
      });
    }
    if (suspended()) {
      if (document.hidden || !by('film').open) story.pause();
      if (document.hidden || !by('tour').open) inside.pause();
      if (document.hidden || !by('preview').open) clip.pause();
    }
    showMotion();
    soundscape();
  }
  video.addEventListener('playing', () => { video.classList.add('on'); showMotion(); });
  video.addEventListener('pause', showMotion);
  video.addEventListener('error', () => {
    video.classList.remove('on');
    const src=video.getAttribute('src');
    const match=[...loops].find(([,url])=>url===src);
    if (src?.startsWith('blob:') && match) {
      loops.set(match[0],match[0]);
      URL.revokeObjectURL(src);
      syncMedia();
      return;
    }
    playing = false;
    showMotion();
  });
  motion.addEventListener('click', () => {
    playing = loops.get(sourceForHero())===null ? !playing : video.paused;
    if (video.error) video.load();
    ready = true;
    syncMedia();
  });
  sound.addEventListener('click', () => { setSound(!enabled); soundscape(); });
  async function setSky(dark) {
    const index = ++skyRequest;
    const sky = by('moonlight');
    if (dark) {
      const path = portraitArt.matches ? 'wood/night-phone.webp' : 'wood/night.webp';
      try {
        if (sky.getAttribute('src') !== path) sky.src = path;
        if (sky.decode) await sky.decode();
        else if (!sky.complete) await new Promise((ok, fail) => { sky.onload = ok; sky.onerror = fail; });
      } catch {
        if (index !== skyRequest) return;
        dark = false;
        remind('밤 풍경을 불러오지 못했어요. 잠시 후 다시 눌러 주세요.');
      }
    }
    if (index !== skyRequest) return;
    night = dark;
    by('evening').classList.toggle('on', night);
    document.body.classList.toggle('night', night);
    for (const b of $$('[data-sky]')) pressed(b, (b.dataset.sky === 'night') === night);
    $('meta[name="theme-color"]').content = night ? '#062447' : '#f8fff7';
    syncMedia();
  }
  for (const button of $$('[data-sky]')) button.addEventListener('click', () => setSky(button.dataset.sky === 'night'));
  onChange(small, () => expandNav(false));
  onChange(portraitArt, () => {
    expandNav(false);
    if (night) setSky(true);
    if (video.getAttribute('src') !== loops.get(sourceForHero())) video.classList.remove('on');
    syncMedia();
  });
  onChange(reduced, () => { if (reduced.matches) { playing = false; syncMedia(); } });
  document.addEventListener('visibilitychange', syncMedia);
  window.addEventListener('pagehide', event => {
    hush(); video.pause(); story.pause(); inside.pause(); clip.pause();
    if (event.persisted===false) {
      for (const url of loops.values()) if (url?.startsWith('blob:')) URL.revokeObjectURL(url);
      loops.clear();
    }
  });
  window.addEventListener('pageshow', () => { measure(); syncMedia(); });
  window.addEventListener('resize', schedule, {passive:true});
  window.addEventListener('scroll', schedule, {passive:true});
  function start() {
    measure();
    ready = true;
    syncMedia();
  }
  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start, {once:true});

  // The visitor explicitly starts the sound or the short. Native dialogs stop
  // ambient playback and preserve focus on the button that opened them.
  const dialogs = $$('dialog');
  const canModal = typeof by('install').showModal === 'function';
  function openDialog(dialog) {
    expandNav(false);
    for (const old of dialogs) if (old.open && old !== dialog) closeDialog(old);
    if (!dialog.open) {
      if (canModal) dialog.showModal();
      else dialog.setAttribute('open', '');
      dialog.scrollTop = 0;
    }
    syncMedia();
  }
  function closeDialog(dialog) {
    if (typeof dialog.close === 'function') dialog.close();
    else { dialog.removeAttribute('open'); dialog.dispatchEvent(new Event('close')); }
  }
  for (const dialog of dialogs) {
    $('[data-close]',dialog).addEventListener('click', () => closeDialog(dialog));
    dialog.addEventListener('click', e => {
      if (e.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) closeDialog(dialog);
    });
    dialog.addEventListener('close', () => {
      if (dialog === by('film')) { story.pause(); story.currentTime = 0; }
      if (dialog === by('tour')) { inside.pause(); inside.currentTime = 0; }
      if (dialog === by('preview')) resetClip();
      syncMedia();
    });
  }
  by('open-letter').addEventListener('click', () => openDialog(by('letter')));
  // On an iPhone, offer a working web activity while the iOS listing is pending.
  const onApple = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  if (onApple && canModal) {
    by('install').setAttribute('data-platform','apple');
    by('ios-try').addEventListener('click', () => closeDialog(by('install')));
  }
  for (const link of $$('[data-install]')) {
    if (onApple && canModal) link.textContent = '앱 안내';
    if (/Android/i.test(navigator.userAgent)) {
      link.href = $('.install .google').href;
    } else if (canModal) {
      link.setAttribute('aria-haspopup','dialog');
      link.addEventListener('click', event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey) return;
        event.preventDefault();
        openDialog(by('install'));
      });
    }
  }
  for (const [key,player] of [['film',story],['tour',inside]]) {
    const trigger = $('[data-' + key + ']');
    if (canModal) trigger.setAttribute('aria-haspopup','dialog');
    trigger.addEventListener('click', event => {
      if (!canModal || event.metaKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
      openDialog(by(key));
      player.play().catch(() => {});
    });
  }

  const locations = {
    plaza: ['새싹 광장','분수 앞에서 밥이와 땀이를 만나요.','Fountain',''],
    gym: ['피트니스센터','덤벨 간판 아래에서 근력 운동을 시작해요.','gym','plates'],
    pool: ['수영장','파란 레인을 따라 힘차게 물살을 갈라요.','pool','stroke'],
    park: ['야외공원','풍차가 보이는 숲길을 걸어요.','park','sole'],
    studio: ['스튜디오','꽃잎 지붕 아래에서 고르게 숨을 쉬어요.','studio','latch'],
    tennis: ['라켓 코트','주황빛 코트에서 가볍게 한 게임 어때요?','tennis','strings'],
    arena: ['실내체육관','파란 돔 아래에서 농구공을 튀겨요.','arena','bounce'],
    brook: ['솔바람 다리','잠깐 쉬면서 오리 가족을 찾아보세요.','Brook','quack']
  };
  const pins = $$('[data-spot]');
  let place = 'plaza';
  function choosePlace(key) {
    const [title,caption,image,fx] = locations[key];
    place = key;
    for (const pin of pins) pressed(pin, pin.dataset.spot === key);
    by('stop-photo').src = 'wood/' + image + '.webp';
    by('stop-name').textContent = title;
    by('stop-caption').textContent = caption;
    by('stop').setAttribute('aria-label',title + ' 풍경 크게 보기');
    effect(fx);
  }
  for (const pin of pins) pin.addEventListener('click', () => {
    if (place === pin.dataset.spot) by('stop').click();
    else choosePlace(pin.dataset.spot);
  });
  by('stop').addEventListener('click', () => {
    const [title,caption,image] = locations[place];
    by('spot-large').src = 'wood/' + image + '.webp';
    by('spot-large').alt = title + ' 입체 풍경';
    by('spot-title').textContent = title;
    by('spot-desc').textContent = caption;
    openDialog(by('landscape'));
  });

  // This gallery never opens a camera. Clips and stills are approved app fixtures.
  const shots = {
    plaza: ['마을 전경','새싹 광장과 운동 시설 여섯 곳을 한눈에 볼 수 있어요.'],
    stroll: ['광장 산책','분수 앞에서 밥이와 땀이에게 인사를 건네요.','',true],
    tennis: ['테니스','내가 고른 운동을 아바타도 같이 시작해요.','',true],
    friends: ['친구 찾기','같은 그룹 친구들이 어디에서 운동하는지 살펴봐요.'],
    rain: ['비 오는 날','서울에 비가 내리는 상황을 재현한 시험 화면이에요.'],
    snow: ['눈 오는 날','서울에 눈이 내리는 상황을 재현한 시험 화면이에요.'],
    closet: ['내 코디','모자와 장식, 운동화까지 고르고 입혀 봐요.','',true],
    season: ['계절 코디','따뜻한 봄날, 벚꽃 머리핀을 꽂고 소풍을 떠나요.','',true],
    outfits: ['코디 저장','마음에 드는 코디를 내 옷장에 보관해요.'],
    sprtrack: ['운동장','새싹 운동마을 소품으로 나만의 운동장을 꾸며요.','',true],
    sprcamp: ['별밤 소풍','텐트 앞에 돗자리를 깔고 밤하늘을 바라봐요.','',true],
    garden: ['나의 숲','취향에 맞게 풍경과 친구들을 골라요.','',true],
    shop: ['잡화점','소품을 고르거나 예시 숲을 눌러 구경해요.'],
    pose: ['자세 코칭','스쿼트 횟수와 관절 각도를 확인해요.','screens/pose.webp'],
    sets: ['세트 리포트','한 세트가 끝나면 횟수별 자세를 살펴봐요.','screens/sets.webp'],
    rep: ['다시보기','궁금한 회차를 선택해 동작을 되짚어 봐요.','screens/rep.webp'],
    alignment: ['체형 분석','메뉴에서 원하는 체형 분석 항목을 확인해요.','screens/alignment.webp'],
    routine: ['맞춤 루틴','추천 운동을 보고 나에게 맞는 루틴을 시작해요.','screens/routine.webp'],
    meal: ['사진 선택','먹을 음식을 찍거나 앨범에서 사진을 골라요.','screens/meal.webp'],
    review: ['먹은 양 확인','AI가 추정한 메뉴와 양을 확인한 뒤 직접 조절해요.','record/meal.webp'],
    today: ['오늘의 기록','식단을 저장하고 오늘의 운동과 함께 살펴봐요.','record/journal.webp'],
    nutrition: ['영양 기록','하루 열량과 영양소의 비율을 한눈에 확인해요.'],
    activity: ['활동 기록','내가 움직인 시간과 걸음 수를 돌아봐요.'],
    group: ['그룹 홈','우리 그룹의 기록과 함께할 미션을 확인해요.','screens/group.webp'],
    feed: ['그룹 피드','친구가 남긴 운동과 식단에 하트로 응원을 보내요.','screens/feed.webp'],
    postcard: ['함께 찍기','친구와 나란히 서서 기념사진을 찍어요.','',true],
    souvenir: ['마스코트와 함께','밥이와 땀이 사이에서 찍은 광장 기념사진이에요.']
  };
  const galleries = {
    town:['마을 산책','plaza','stroll','tennis','friends'],
    sky:['서울 날씨 예시','plaza','rain','snow'],
    wardrobe:['아바타 옷장','closet','season','outfits'],
    garden:['나만의 숲','sprtrack','sprcamp','shop','garden'],
    coach:['AI 운동 코치','pose','sets','rep','alignment','routine'],
    meal:['식단과 활동','meal','review','today','nutrition','activity'],
    group:['우리끼리','group','feed','friends'],
    memory:['광장 기념사진','postcard','souvenir']
  };
  const shot = by('shot'), watch = by('watch'), preview = by('preview');
  let selected = '', activeStep = 'pose';
  function resetClip() {
    clip.pause();
    if (clip.getAttribute('src')) { clip.removeAttribute('src'); clip.load(); }
    clip.hidden = true;
    shot.hidden = false;
    $('span',watch).textContent = '움직임 보기';
    glyph(watch,'play');
  }
  function showScreen(key) {
    resetClip();
    selected = key;
    const [name,desc,custom,hasClip] = shots[key];
    for (const tab of $$('.choices button',preview)) pressed(tab,tab.dataset.screen === key);
    const url = key === 'pose' ? poseSrc(+by('moves').value) : custom || 'record/' + key + '.webp';
    shot.src = url;
    shot.alt = name + ' 앱 화면';
    clip.poster = url;
    by('shot-text').textContent = desc;
    watch.hidden = !hasClip;
    by('expand').href = url;
  }
  function showGallery(group, first) {
    const [title,...keys] = galleries[group];
    const tabGroup = $('.choices', preview);
    tabGroup.replaceChildren();
    by('preview-heading').textContent = title;
    for (const key of keys) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = shots[key][0];
      button.dataset.screen = key;
      button.addEventListener('click',() => showScreen(key));
      tabGroup.append(button);
    }
    showScreen(keys.includes(first) ? first : keys[0]);
    openDialog(preview);
  }
  for (const button of $$('[data-gallery]')) {
    button.setAttribute('aria-haspopup', 'dialog');
    button.addEventListener('click', () => {
      const { gallery, image } = button.dataset;
      let first = image;
      if (gallery === 'coach') first = activeStep;
      if (gallery === 'town') first = place === 'tennis' ? 'tennis' : 'stroll';
      showGallery(gallery,first);
    });
  }
  watch.addEventListener('click', () => {
    if (!clip.hidden) { resetClip(); return; }
    if (!shots[selected][3]) return;
    clip.src = 'record/' + selected + '.mp4';
    clip.hidden = false;
    shot.hidden = true;
    glyph(watch,'still');
    $('span',watch).textContent = '이미지 보기';
    clip.muted = true;
    clip.play().catch(() => {});
  });
  clip.addEventListener('error',() => {
    if (clip.hidden || !clip.getAttribute('src')) return;
    resetClip();
    by('shot-text').textContent = '영상을 불러오지 못해 같은 장면의 이미지를 보여드려요.';
  });
  function moveThroughGallery(step, focus = false) {
    const list = $$('.choices button', preview);
    const index = list.findIndex(b => b.dataset.screen === selected);
    if (index < 0) return;
    const next = list[(index + step + list.length) % list.length];
    next.click();
    if (focus) next.focus({preventScroll:true});
  }
  preview.addEventListener('keydown', e => {
    if (e.target === clip || !['ArrowLeft','ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    moveThroughGallery(e.key === 'ArrowRight' ? 1 : -1, true);
  });
  // Only the stills respond to swipes. Video controls, vertical scrolling
  // and pinch zoom retain their native gestures.
  let swipe;
  shot.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) { swipe = null; return; }
    swipe = {pointer:e.pointerId, x:e.clientX, y:e.clientY, start:selected};
    shot.setPointerCapture(e.pointerId);
  });
  function releaseSwipe(e) {
    if (!swipe || e.pointerId !== swipe.pointer) return;
    const {x,y,start} = swipe;
    swipe = null;
    if (shot.hasPointerCapture(e.pointerId)) shot.releasePointerCapture(e.pointerId);
    if (e.type !== 'pointerup' || shot.hidden || !preview.open || start !== selected) return;
    const dx = e.clientX - x, dy = e.clientY - y;
    if (Math.abs(dx) < 33 || Math.abs(dx) < Math.abs(dy)*1.6) return;
    moveThroughGallery(dx < 0 ? 1 : -1);
  }
  for (const event of ['pointerup','pointercancel','lostpointercapture']) shot.addEventListener(event,releaseSwipe);

  // The angle and repetition count are the labels captured on each of the
  // original fourteen frames, not a live estimate of a visitor's movement.
  const knee = [90,123,140,156,175,175,159,131,114,91,99,115,126,149];
  const slider = by('moves'), workout = by('workout');
  const poseSrc = n => 'screens/pose' + (n ? '-' + (n + 12) : '') + '.webp';
  let queuedFrame = 0, warmed = false;
  function warmFrames() {
    if (warmed || constrained()) return;
    warmed = true;
    for (let i=1;i<knee.length;i++) {
      const img = new Image();
      img.fetchPriority = 'low';
      img.src = poseSrc(i);
    }
  }
  function showExercise(step) {
    const n = +slider.value;
    const active = step === 'pose';
    const seq = ++queuedFrame;
    activeStep = step;
    for (const btn of $$('[data-step]')) pressed(btn,btn.dataset.step === step);
    by('step-caption').hidden = active;
    by('try-it').hidden = !active;
    by('gauge').hidden = !active;
    const src = active ? poseSrc(n) : shots[step][2];
    const img = new Image();
    img.onload = () => {
      if (seq !== queuedFrame) return;
      workout.src = src;
      workout.alt = shots[step][0] + ' 앱 화면';
      by('step-caption').textContent = shots[step][1];
      if (!active) return;
      const reps = n < 3 ? 10 : 11;
      by('count').textContent = reps + '회';
      by('knee').textContent = knee[n] + '°';
      slider.setAttribute('aria-valuetext',reps + '회, 무릎 각도 ' + knee[n] + '도');
    };
    img.onerror = () => {
      if (seq === queuedFrame) remind('화면을 불러오지 못했어요. 다시 선택해 주세요.');
    };
    img.src = src;
  }
  for (const mode of $$('[data-step]')) mode.addEventListener('click', () => showExercise(mode.dataset.step));
  slider.addEventListener('input', () => showExercise('pose'));
  for (const evt of ['focus','pointerdown','pointerenter']) slider.addEventListener(evt, warmFrames,{once:true});
  if ('IntersectionObserver' in window) {
    const loadPoses = new IntersectionObserver(entries => {
      if (entries.some(item => item.isIntersecting)) { warmFrames(); loadPoses.disconnect(); }
    }, {rootMargin:'200px'});
    loadPoses.observe(by('move'));
  }
  const catalog = by('exercise-list'), search = by('search'), results = by('results');
  let groups = [], selectedGroup = '전체';
  function normalized(text) { return text.normalize('NFC').replace(/\s+/g,'').toLowerCase(); }
  function listMoves() {
    const query = normalized(search.value);
    results.replaceChildren();
    let total = 0;
    for (const group of groups) {
      if (selectedGroup !== '전체' && group.name !== selectedGroup) continue;
      const matches = group.items.filter(item => normalized(group.name + item).includes(query));
      if (!matches.length) continue;
      const title = document.createElement('h3');
      title.textContent = group.name;
      const list = document.createElement('ul');
      for (const item of matches) {
        const li = document.createElement('li'); li.textContent = item; list.append(li);
      }
      results.append(title,list);
      total += matches.length;
    }
    by('match').textContent = total ? selectedGroup + ' · ' + total + '종' : '일치하는 운동이 없어요. 다른 이름이나 부위를 확인해 보세요.';
    for (const b of $$('.groups button', catalog)) pressed(b,selectedGroup === b.textContent);
  }
  function renderGroups() {
    const host = $('.groups',catalog);
    host.replaceChildren();
    for (const name of ['전체',...groups.map(o => o.name)]) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = name;
      button.addEventListener('click', () => { selectedGroup = name; listMoves(); });
      host.append(button);
    }
    listMoves();
  }
  search.addEventListener('input', () => { selectedGroup = '전체'; listMoves(); });
  async function showCatalog() {
    openDialog(catalog);
    selectedGroup = '전체';
    search.value = '';
    if (groups.length) { listMoves(); return; }
    by('match').textContent = '운동 목록을 불러오는 중이에요.';
    search.disabled = true;
    try {
      const response = await fetch('record/coach.json');
      if (!response.ok) throw new Error('catalog');
      groups = await response.json();
      renderGroups();
      search.disabled = false;
    } catch {
      by('match').textContent = '운동 목록을 불러오지 못했어요. ';
      const retry = document.createElement('button');
      retry.type = 'button'; retry.textContent = '다시 시도';
      retry.addEventListener('click',showCatalog);
      by('match').append(retry);
    }
  }
  $('[data-open="exercise-list"]').addEventListener('click', showCatalog);
})();
