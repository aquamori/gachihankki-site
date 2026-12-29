/* The mobile compositor and this smaller exercise use the same 360 × 540
 * coordinate space. Keep each source path flat. No shadow or depth effect. */
(() => {
  'use strict';
  const WIDTH=360, HEIGHT=540;
  const clamp = (v,a,b) => Math.max(a, Math.min(b,v));
  const fixed = p => ['bg','floor','fx'].includes(p.type);
  const at = (album,n) => album.props[n-1];
  const groups = {친구:['an'],시설:['big'],소품:['it'],풍경:['hang','bg','floor','fx']};
  const copy = state => ({scene:state.scene, list:state.list.map(v=>v.slice())});
  const fromSample = (book,i) => copy({scene:i, list:book.plans[i].placed});
  const position = ([,x,y],p) => 'translate(' + x + ' ' + y + ') scale(' + p.scale + ')';
  function boundary(prop) {
    const [x,y,w,h] = prop.box, k = prop.scale;
    return [(x-(prop.type==='big'?180:0))*k, (y-(prop.type==='big'?390:0))*k, w*k, h*k];
  }
  function shifted(entry, prop, x, y) {
    if (fixed(prop)) return entry.slice();
    const [left,top,w,h] = boundary(prop);
    const cx = clamp(x,1-left,WIDTH-left-w-1);
    const cy = clamp(y,-top,prop.type==='hang' ? 133 : HEIGHT-top-h-1);
    return [entry[0],Math.round(cx*10)/10,Math.round(cy*10)/10];
  }
  function rectangle(book,r) {
    const [x,y,w,h]=boundary(at(book,r[0]));
    return [x+r[1],y+r[2],w,h];
  }
  function intersection(a,b) {
    return Math.max(0,Math.min(a[0]+a[2],b[0]+b[2])-Math.max(a[0],b[0])) *
      Math.max(0,Math.min(a[1]+a[3],b[1]+b[3])-Math.max(a[1],b[1]));
  }
  // Start new props where they obscure the least artwork.
  function spot(book,list,item) {
    if (fixed(item)) return [item.n,180,270];
    if (item.type === 'hang') return [item.n,180,0];
    const objects=list.filter(q=>!fixed(at(book,q[0]))).map(v=>rectangle(book,v));
    const row=item.type === 'big' ? 318 : item.type === 'an' ? 476 : 394;
    let best=[],cost=Infinity;
    for (let x=16;x<=348;x+=20) for (let y=242;y<=534;y+=18) {
      const pos=shifted([item.n],item,x,y), box=rectangle(book,pos);
      const overlap=objects.reduce((sum,obj)=>sum+intersection(obj,box),0);
      const loss=overlap*6+Math.abs(pos[1]-180)*.16+Math.abs(pos[2]-row);
      if (loss<cost) {best=pos; cost=loss;}
    }
    return best;
  }
  function toggle(book,list,prop) {
    const present = list.some(entry=>entry[0]===prop.n);
    if (present && prop.type==='bg') return list;
    if (present) return list.filter(entry=>entry[0]!==prop.n);
    const next = fixed(prop)||prop.type==='hang' ? list.filter(q=>at(book,q[0]).type!==prop.type) : list.slice();
    next.push(spot(book,next,prop));
    return next;
  }
  function render(book,list,editable=false) {
    const order=f=>f.type==='bg'?-3000:f.type==='floor'?-2500:f.type==='hang'?-1000:f.type==='fx'?2000:0;
    const value=q=>order(at(book,q[0]))+q[2];
    return list.slice().sort((a,b)=>value(a)-value(b)).map(entry=>{
      const p=at(book,entry[0]);
      if (fixed(p)) return '<g pointer-events="none">'+p.art+'</g>';
      const [x,y,w,h]=boundary(p).map(v=>v/p.scale);
      const big=p.type==='big';
      const handles=editable ? ' data-key="'+p.n+'" tabindex="0" role="button" aria-label="'+p.name+', 위치 선택" aria-pressed="false"' : '';
      const hint=editable ? '<rect class="hint" x="'+(x-3)+'" y="'+(y-3)+'" width="'+(w+6)+'" height="'+(h+6)+'" rx="9"/>' : '';
      const thread=p.type==='hang' && entry[2]>0 ? (p.n===33?[0]:p.n===34?[-73,73]:[-78,78]).map(dx=>'<path pointer-events="none" stroke="#367867" stroke-width="1.9" d="M'+dx+' 1V-180"/>').join('') : '';
      return '<g'+handles+' transform="'+position(entry,p)+'">'+thread+hint+
        (big?'<g transform="translate(-180 -390)">'+p.art+'</g>':p.art)+'</g>';
    }).join('');
  }
  const source=(book,list,scale=3)=>'<svg xmlns="http://www.w3.org/2000/svg" width="'+WIDTH*scale+'" height="'+HEIGHT*scale+'" viewBox="0 0 360 540">'+render(book,list)+'</svg>';
  // Compose a self-contained story card. All three greetings and the two
  // mascots are local path artwork. Only an explicitly requested store QR
  // can be included. No group code, name or health data enters this file.
  function postcard(book, list, art, choice, withCode) {
    const theme = art.phrases[choice];
    const bloom = (x,y,angle) => '<g transform="translate('+x+' '+y+') rotate('+angle+')">' +
      [0,72,144,216,288].map(turn=>'<ellipse transform="rotate('+turn+')" cy="-18" rx="13.6" ry="17.2" fill="'+theme.petal+'"/>').join('') +
      '<circle r="11.2" fill="#fff6b8"/></g>';
    const dots = (x,y) => '<path transform="translate('+x+' '+y+')" fill="'+theme.dot+'" d="M0 -17 Q2 -2 13 0 Q2 2 0 17 Q-2 2 -13 0 Q-2 -2 0 -17"/>';
    const footer = '<g fill="#07523b" transform="translate('+(withCode?0:244)+' 0)">' +
      '<g transform="translate(86 1698) scale(.866)">'+art.mascots+'</g><path d="'+art.footer+'"/>' +
      '<path d="'+(withCode?art.play:art.line)+'"/></g>';
    const code = withCode ? '<g shape-rendering="crispEdges" transform="translate(772 1664) scale(5)">'+art.qr+'</g>' : '';
    return '<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">'+
      '<rect width="1080" height="1920" fill="'+theme.surface+'"/>' +
      bloom(94,122,-18) + dots(141,172) + bloom(985,145,9) + dots(939,97) +
      '<path fill="'+theme.ink+'" d="'+theme.title+'"/>'+
      '<rect x="62" y="222" width="956" height="1415" rx="50" fill="#fff"/>' +
      '<defs><clipPath id="grove"><rect x="81" y="241" width="918" height="1377" rx="35"/></clipPath></defs>' +
      '<g clip-path="url(#grove)"><g transform="translate(81 241) scale(2.55)">'+render(book,list)+'</g></g>' +
      footer + code + '</svg>';
  }
  if (typeof module === 'object' && module.exports) {
    module.exports = {fromSample, copy, toggle, boundary, shifted, render, source, groups, fixed, postcard}; return;
  }
  const id=name=>document.getElementById(name);
  const paper=id('paper'), sample=id('sample'), shelf=id('props'), tabs=id('categories');
  const undo=id('undo'), restore=id('restore'), save=id('save'), share=id('share');
  const notify=s=>{id('desk-message').textContent=s;};
  const categoryButtons=new Map(),trayButtons=new Map();
  let book, state, group='친구', past=[], selected=null, drag=null;
  let file=null, delay, iteration=0, canSend=false;
  // On iOS a tap outside the system share sheet can also reach the SVG
  // beneath it. Ignore that dismissal, including the final animation frame.
  let sharing=false, resumeTouch=0;
  const closingSheet=()=>sharing || performance.now()<resumeTouch;
  async function sendImage(title,png,failed) {
    if (sharing || !png || !canSend) return;
    sharing=true;
    try { await navigator.share({title,files:[png]}); }
    catch(e) { if (e.name!=='AbortError') failed(); }
    finally { sharing=false; resumeTouch=performance.now()+260; }
  }
  document.addEventListener('click',e=>{
    if (!closingSheet() || !e.isTrusted || !e.detail) return;
    if (e.pointerType==='touch' || e.sourceCapabilities?.firesTouchEvents) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  },true);
  function snapshot() {
    past.push(copy(state));
    if (past.length>40) past.shift();
  }
  function choose(n) {
    selected = n;
    for (const obj of paper.querySelectorAll('[data-key]')) {
      obj.setAttribute('aria-pressed', String(+obj.dataset.key===n));
    }
  }
  function highlight() {
    const set=new Set(state.list.map(q=>q[0]));
    for (const [n,b] of trayButtons) b.setAttribute('aria-pressed',String(set.has(n)));
    undo.disabled=!past.length;
    restore.disabled=JSON.stringify(state.list)===JSON.stringify(book.plans[state.scene].placed);
  }
  function update(keepFocus=false) {
    if (drag) return;
    sample.value=String(state.scene);
    paper.innerHTML=render(book,state.list,true);
    highlight();
    choose(selected);
    if (keepFocus && selected) paper.querySelector('[data-key="'+selected+'"]')?.focus({preventScroll:true});
    refreshFile();
  }
  function apply(prop) {
    if (drag) return;
    const list=toggle(book,state.list,prop);
    if (list===state.list) { notify('다른 하늘을 고르면 배경이 바뀌어요.'); return; }
    snapshot();
    const added=list.some(q=>q[0]===prop.n);
    selected=added&&!fixed(prop)?prop.n:null;
    state.list=list;
    update();
    notify(prop.name+(added?' 배치 완료':' 빼기 완료'));
  }
  function setupTray() {
    for (const kind of Object.keys(groups)) {
      const button=document.createElement('button');
      button.type='button'; button.textContent=kind;
      button.addEventListener('click', ()=>{ group=kind; displayTray(); });
      tabs.append(button);
      categoryButtons.set(kind,button);
    }
    for (const prop of book.props) {
      const button=document.createElement('button');
      button.type='button'; button.title=prop.name;
      button.setAttribute('aria-label',prop.name);
      button.innerHTML='<svg aria-hidden="true" viewBox="'+prop.view+'">'+prop.art+'</svg>'+
        '<svg class="icon" aria-hidden="true"><use href="#i-check"/></svg>';
      button.addEventListener('click',()=>apply(prop));
      shelf.append(button);
      trayButtons.set(prop.n,button);
    }
    displayTray();
  }
  function displayTray() {
    for (const [kind,b] of categoryButtons) b.setAttribute('aria-pressed',String(group===kind));
    for (const [n,b] of trayButtons) b.hidden=!groups[group].includes(at(book,n).type);
    highlight();
  }
  sample.addEventListener('change', () => {
    if (drag) return;
    snapshot();
    state=fromSample(book, +sample.value);
    selected=null;
    update();
    notify('예시 숲을 열었어요. '+book.plans[state.scene].name);
  });
  restore.addEventListener('click',()=>{
    if (drag) return;
    snapshot(); state=fromSample(book,state.scene); selected=null;
    update(); notify('처음 배치로 돌아왔어요.');
  });
  undo.addEventListener('click',()=>{
    if (!past.length||drag) return;
    state=past.pop(); selected=null; update(); notify('한 단계 되돌렸어요.');
  });

  function point(event) {
    const rect=paper.getBoundingClientRect();
    return [(event.clientX-rect.left)*WIDTH/rect.width,(event.clientY-rect.top)*HEIGHT/rect.height];
  }
  const entry=n=>state.list.find(p=>p[0]===n);
  function moveItem(n,x,y,keyboard=false) {
    const old=entry(n);
    if (!old) return;
    const next=shifted(old, at(book,n), x,y);
    if (old[1]===next[1] && old[2]===next[2]) return;
    snapshot(); state.list[state.list.indexOf(old)]=next;
    selected=n; update(keyboard);
    notify(at(book,n).name+' 위치를 옮겼어요.');
  }
  // An empty patch can start a scroll. Only a completed tap should place
  // the selected item, even if the OS takes over a pan after pointerdown.
  let placement=null;
  function begin(e) {
    placement=null;
    if (drag || !e.isPrimary || e.button!==0 || (e.pointerType==='touch' && closingSheet())) return;
    const g=e.target.closest('[data-key]');
    const [x,y]=point(e);
    if (!g) {
      if (selected) placement={pid:e.pointerId,n:selected,x,y};
      return;
    }
    const n=+g.dataset.key, before=entry(n);
    drag={pid:e.pointerId,g,n,before,last:before,moved:false,x,y};
    paper.setPointerCapture(e.pointerId);
  }
  function move(e) {
    if (placement && placement.pid===e.pointerId) {
      const [x,y]=point(e);
      if (Math.hypot(x-placement.x,y-placement.y)>8) placement=null;
    }
    if (!drag || e.pointerId!==drag.pid) return;
    const [x,y]=point(e);
    const dx=x-drag.x,dy=y-drag.y;
    if (!drag.moved && dx*dx+dy*dy<9) return;
    const p=at(book,drag.n);
    drag.moved=true; drag.g.classList.add('dragging');
    drag.last=shifted(drag.before,p,drag.before[1]+dx,drag.before[2]+dy);
    drag.g.setAttribute('transform',position(drag.last,p));
  }
  function finish(e) {
    if (placement && placement.pid===e.pointerId) {
      const {n,x,y}=placement;
      placement=null;
      if (e.type==='pointerup' && selected===n && entry(n)) {
        const [tx,ty]=point(e);
        if (Math.hypot(tx-x,ty-y)<=8) {
          const [ox,oy,w,h]=boundary(at(book,n));
          moveItem(n,x-ox-w/2,y-oy-h/2); choose(null);
        }
      }
      return;
    }
    if (!drag || e.pointerId!==drag.pid) return;
    const {pid,g,n,before,last,moved}=drag;
    drag=null;
    if (paper.hasPointerCapture(pid)) paper.releasePointerCapture(pid);
    g.classList.remove('dragging');
    const prop=at(book,n);
    if (e.type!=='pointerup') { g.setAttribute('transform',position(before,prop)); return; }
    if (moved) {
      moveItem(n,last[1],last[2]); choose(null);
    } else {
      choose(n===selected ? null : n);
      notify(selected ? prop.name+' 선택. 빈 곳을 눌러 옮겨요.' : '');
    }
  }
  // Some Android WebViews ignore touch-action on a non-box SVG group.
  // Suppress panning only for single-finger object gestures. Empty areas
  // stay scrollable and the page's pinch-to-zoom remains available.
  function onObjectTouch(e) {
    if (!e.cancelable || e.touches.length!==1) return;
    if (drag || e.target.closest('[data-key]')) e.preventDefault();
  }
  paper.addEventListener('touchstart',onObjectTouch,{passive:false});
  paper.addEventListener('touchmove',onObjectTouch,{passive:false});
  paper.addEventListener('pointerdown',begin);
  paper.addEventListener('pointermove',move);
  for (const event of ['pointerup','pointercancel','lostpointercapture']) paper.addEventListener(event,finish);
  paper.addEventListener('keydown',e=>{
    const n=Number(e.target.closest('[data-key]')?.dataset.key);
    if (!n||drag) return;
    const box=entry(n);
    const step=e.shiftKey?14:4;
    if (['Delete','Backspace'].includes(e.key)) {
      e.preventDefault();
      const fallback=paper.querySelector('[data-key]:not([data-key="'+n+'"])')?.dataset.key;
      apply(at(book,n));
      (fallback ? paper.querySelector('[data-key="'+fallback+'"]') : undo)?.focus({preventScroll:true});
      return;
    }
    if (['Enter',' '].includes(e.key)) {
      e.preventDefault(); choose(n===selected?null:n);
      notify(selected?'방향키로 옮기거나 Delete 키로 뺄 수 있어요.':''); return;
    }
    if (e.key==='Escape') { choose(null); notify(''); return; }
    const v={ArrowUp:[0,-step],ArrowDown:[0,step],ArrowLeft:[-step,0],ArrowRight:[step,0]}[e.key];
    if (v) { e.preventDefault(); moveItem(n,box[1]+v[0],box[2]+v[1],true); }
  });

  // Export only artwork. UI handles, selection state and focus rings never
  // become part of the PNG. All file creation stays on the visitor's device.
  async function imageFile() {
    const sceneName=book.plans[state.scene].name;
    return png(source(book,state.list),1620,'땀방울숲 - '+sceneName+'.png');
  }
  async function png(svg,height,name) {
    const vector = new Blob([svg], {type:'image/svg+xml;charset=utf-8'});
    const url = URL.createObjectURL(vector);
    try {
      const img = new Image();
      await new Promise((resolve,reject)=>{img.onload=resolve; img.onerror=reject; img.src=url;});
      const canvas = document.createElement('canvas');
      canvas.width=1080; canvas.height=height;
      canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);
      const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('png')),'image/png'));
      return new File([blob],name,{type:'image/png'});
    } finally { URL.revokeObjectURL(url); }
  }
  function canShareFile(result) {
    if (!canSend) return false;
    try { return !!navigator.canShare({files:[result]}); }
    catch { return false; }
  }
  function refreshFile() {
    const current=++iteration;
    file=null;
    clearTimeout(delay);
    if (!canSend) return;
    share.disabled=true;
    delay=setTimeout(async()=>{
      try {
        const result=await imageFile();
        if (current!==iteration) return;
        file=result;
        share.hidden=!canShareFile(result);
        share.disabled=false;
      } catch {
        if (current===iteration) share.hidden=true;
      }
    },450);
  }
  function availableDownload(url, filename) {
    const tmp=document.createElement('a');
    tmp.href=url; tmp.download=filename; tmp.rel='noopener';
    document.body.append(tmp); tmp.click(); tmp.remove();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
  }
  save.addEventListener('click',async()=>{
    if (drag) return;
    save.disabled=true;
    const savedState=iteration;
    try {
      const result=file || await imageFile();
      if (savedState!==iteration) {notify('숲이 바뀌었어요. 다시 저장해 주세요.'); return;}
      availableDownload(URL.createObjectURL(result),result.name);
      notify('그림 파일을 만들었어요. PNG · 1080 × 1620');
    } catch {
      notify('그림을 저장할 수 없어요. 이 기기의 다운로드 설정을 확인해 주세요.');
    } finally { save.disabled=false; }
  });
  share.addEventListener('click',()=>sendImage('내가 꾸민 땀방울숲',file,
    ()=>notify('그림을 저장한 뒤 사진으로 공유해 주세요.')));
  const letter=id('letter'), openLetter=id('open-letter'), shot=id('letter-png');
  const greeting=id('line-picker'), includeCode=id('with-play'), saveCard=id('save-card');
  const shareCard=id('share-card'), letterStatus=id('letter-status');
  const zoom=id('letter-zoom'), zoomName=id('zoom-name');
  let artwork, selectedGreeting=0, cardTicket=0, cardURL, cardFile;
  function zoomLetter(expanded) {
    letter.classList.toggle('large-card',expanded);
    zoom.setAttribute('aria-expanded',String(expanded));
    zoomName.textContent=expanded?'원래 크기':'크게 보기';
    zoom.setAttribute('aria-label','엽서 '+zoomName.textContent);
    letter.scrollTop=0;
  }
  zoom.addEventListener('click',()=>{
    if (cardFile) zoomLetter(zoom.getAttribute('aria-expanded')!=='true');
  });
  function clearCard() {
    zoomLetter(false);
    zoom.disabled=true;
    cardTicket++;
    saveCard.disabled=true;
    shareCard.disabled=true;
    cardFile=null;
    shot.removeAttribute('src');
    shot.hidden=true;
    if (cardURL) URL.revokeObjectURL(cardURL);
    cardURL=null;
  }
  async function compose() {
    const number=++cardTicket;
    zoom.disabled=true;
    const variant=selectedGreeting, qr=includeCode.checked;
    saveCard.disabled=true;
    shareCard.disabled=true;
    cardFile=null;
    letterStatus.textContent='엽서를 만들고 있어요.';
    for (const b of greeting.children) b.setAttribute('aria-pressed',String(+b.dataset.greeting===variant));
    try {
      if (!artwork) {
        const response=await fetch('glade/card.json');
        if (!response.ok) throw Error('letter');
        const art=await response.json();
        if (number!==cardTicket || !letter.open) return;
        artwork=art;
      }
      const svg=postcard(book,state.list,artwork,variant,qr);
      const result=await png(svg,1920,'땀방울숲 - 숲속 엽서.png');
      if (number!==cardTicket || !letter.open) return;
      const previous=cardURL;
      cardFile=result; cardURL=URL.createObjectURL(result);
      shot.alt=artwork.phrases[variant].label+' '+book.plans[state.scene].name+' 엽서'+(qr?', Google Play QR 코드 포함':'');
      shot.src=cardURL;
      shot.hidden=false;
      zoom.disabled=false;
      if (previous) URL.revokeObjectURL(previous);
      saveCard.disabled=false;
      shareCard.disabled=false;
      shareCard.hidden=!canShareFile(result);
      letterStatus.textContent='세로 엽서 · PNG · 1080 × 1920';
    } catch {
      if (number!==cardTicket) return;
      clearCard();
      letterStatus.textContent='엽서를 완성하지 못했어요. ';
      const retry=document.createElement('button');
      retry.type='button'; retry.textContent='다시 시도';
      retry.addEventListener('click',compose);
      letterStatus.append(retry);
    }
  }
  openLetter.addEventListener('click',()=>{ if (letter.open) compose(); });
  letter.addEventListener('close',clearCard);
  for (const button of document.querySelectorAll('[data-greeting]')) button.addEventListener('click',()=>{
    selectedGreeting=Number(button.dataset.greeting);
    compose();
  });
  includeCode.addEventListener('change',compose);
  saveCard.addEventListener('click',()=>{
    if (!cardFile) return;
    availableDownload(URL.createObjectURL(cardFile),cardFile.name);
    letterStatus.textContent='엽서 파일을 만들었어요. PNG · 1080 × 1920';
  });
  shareCard.addEventListener('click',()=>sendImage('숲에서 보낸 엽서',cardFile,
    ()=>{letterStatus.textContent='엽서를 저장한 뒤 사진으로 공유해 주세요.';}));

  async function init() {
    try {
      const response=await fetch('glade/album.json');
      if (!response.ok) throw Error('album');
      book=await response.json();
      if (book.props.length!==40 || book.plans.length!==8) throw Error('inventory');
      sample.replaceChildren();
      book.plans.forEach((plan,i)=>sample.add(new Option(plan.name,String(i))));
      state=fromSample(book,6);
      setupTray();
      canSend=typeof navigator.canShare==='function' && typeof navigator.share==='function';
      update();
      id('paper-cover').hidden=true;
      paper.removeAttribute('hidden');
      sample.disabled=false; save.disabled=false; openLetter.disabled=false;
      notify('');
    } catch {
      notify('소품을 불러오지 못했어요. ');
      const retry=document.createElement('button');
      retry.type='button'; retry.textContent='다시 시도'; retry.addEventListener('click',init);
      id('desk-message').append(retry);
    }
  }
  if ('IntersectionObserver' in window) {
    const observer=new IntersectionObserver(events=>{
      if (!events.some(e=>e.isIntersecting)) return;
      observer.disconnect(); init();
    },{rootMargin:'380px'});
    observer.observe(id('garden'));
  } else init();
})();
