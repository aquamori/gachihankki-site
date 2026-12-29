'use strict';
(() => {
 const one=s=>document.querySelector(s);
 const body=document.body, $world=one('.world'), canvas=one('#scene'), scroll=one('.scroll');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const dialog=one('#install');
 const appleMobile=/iPhone|iPad|iPod/i.test(navigator.userAgent)||(/Macintosh/i.test(navigator.userAgent)&&navigator.maxTouchPoints>1);
 const isPhone=()=>!appleMobile&&/Android|Mobile/i.test(navigator.userAgent);
 if(appleMobile){
   one('#install-title').textContent='App Store는 준비 중이에요.';
   one('#install p').hidden=true;
   one('#install .qr').hidden=true;
   one('#install small').hidden=true;
   one('#install .google').hidden=true;
   one('.download').setAttribute('href','#install');
   one('.download').setAttribute('aria-haspopup','dialog');
 }
 for(const a of document.querySelectorAll('[data-download]')){
   a.addEventListener('click',ev=>{
    if(appleMobile&&a.classList.contains('google'))return;
    if(isPhone()||ev.metaKey||ev.ctrlKey||ev.shiftKey)return;
    if(!dialog.showModal){
     if(appleMobile){ev.preventDefault();one('.apple').scrollIntoView({block:'center'})}
     return
    }
    ev.preventDefault();dialog.showModal();
   });
 }
 dialog.addEventListener('click',ev=>{if(ev.target!==dialog)return;const r=dialog.getBoundingClientRect();if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)dialog.close()});
 const dots=[[10,45,6],[22,24,6],[15,72,4],[44,20,6],[56,27,4],[35,11,4],[9,41,3],[64,26,7],[84,32,5],[93,49,6],[73,85,6],[36,87,4],[17,83,5],[93,61,5],[37,32,5],[64,48,5],[22,53,4],[56,13,4],[6,51,3],[41,64,4],[83,39,5],[59,72,4],[79,55,4],[37,16,5],[47,24,18],[59,17,21],[8,55,19],[90,35,14],[63,69,14],[32,40,15],[79,75,14]];
 dots.forEach(([x,y,s],i)=>{
  const e=document.createElement('i');
  if(s>10)e.className='star';
  e.style.cssText='top:'+y+'%;left:'+x+'%;--s:clamp(3px,'+(s*.114)+'vmin,'+s+'px);--d:'+(1.33+i%6*.46)+'s;--a:-'+(i*.417)+'s';
  one('#motes').append(e);
 });
const all=s=>Array.from(document.querySelectorAll(s)),gallery=one('#gallery'),full=one('#full'),tabs=one('.choices');
 const capture=id=>(['sprtrack','sprcamp'].includes(id)?'record/':'screens/')+id+'.webp';
 const names={sprtrack:'운동장',sprcamp:'별밤 소풍',pose:'자세 코칭',sets:'세트 리포트',rep:'다시보기',today:'오늘',meal:'사진 선택','bibimbap-review':'AI 분석',alignment:'체형 분석',routine:'맞춤 루틴',town:'땀방울숲 마을',forest:'나만의 숲','forest-night':'숲 꾸미기',atlas:'탐험도감',feed:'그룹 피드',group:'우리 그룹 숲'};
 const choices=()=>Array.from(tabs.children);
 function showShot(id){
   one('#label').textContent=({pose:'실시간 AI 자세 코칭',rep:'횟수별 동작 다시보기',alignment:'내 체형 리포트',routine:'체형에 맞는 운동 고르기'}[id]||names[id]);
   one('#gallery p').textContent=['pose','sets','rep'].includes(id)?'가상 동작으로 시연한 스쿼트 예시예요.':['alignment','routine'].includes(id)?'가상 데이터로 만든 체형 분석과 추천 루틴 예시예요.':'테스트 계정으로 촬영한 앱 화면이에요.';full.alt=names[id]+' 앱 시연 화면';full.src=capture(id);
   choices().forEach(a=>a.setAttribute('aria-pressed',a.dataset.shot===id?'true':'false'));
 }
 all('[data-show]').forEach(a=>a.addEventListener('click',()=>{
   if(a.dataset.focus==='catalog')return openCatalog();
   const ids=a.dataset.show.split(',');
   const active=a.dataset.focus||ids[0];
   if(!gallery.showModal){location.href=capture(active);return}
   tabs.replaceChildren();
   if(ids.length>1)ids.forEach(id=>{
      const b=document.createElement('button');b.textContent=names[id];b.dataset.shot=id;b.onclick=()=>showShot(id);tabs.append(b);
   });
   showShot(active);gallery.showModal();
 }));
 gallery.addEventListener('click',e=>{
  if(e.target!==gallery)return;
  const r=gallery.getBoundingClientRect();if(e.clientX<r.x||e.clientX>r.right||e.clientY<r.y||e.clientY>r.bottom)gallery.close();
 });
 let swipe;
 function turn(n){const a=choices();if(a.length){let i=a.findIndex(b=>b.getAttribute('aria-pressed')==='true');a[(i+n+a.length)%a.length].click()}}
 gallery.addEventListener('keydown',e=>{if(e.key==='ArrowRight')turn(1);if(e.key==='ArrowLeft')turn(-1)});
 full.addEventListener('touchstart',e=>{swipe=e.touches[0].clientX},{passive:true});
 full.addEventListener('touchend',e=>{let a=swipe-e.changedTouches[0].clientX;if(Math.abs(a)>46)turn(Math.sign(a))},{passive:true});

 const sat=t=>Math.min(1,Math.max(0,t)),sm=t=>(t=sat(t),t*t*(3-2*t)),lerp=(x,y,u)=>x+(y-x)*u;
 const sections=all('main section'),links=all('nav a'),hints=one('.hint'),sky=one('#sky'),main=one('main'),coins=one('#coins'),labels=all('.tags b');
 const faces=sections.map(el=>({el,text:el.querySelector('.intro'),graphics:el.querySelector('.overlay'),area:el.querySelector('.world'),shade:el.querySelector('.shade')}));
 const mealCam=one('.meal-cam'),review=one('.meal-review'),feed=one('.feed-card'),group=one('.group-card'),runner=one('.run-cam'),glow=one('#motes');
 const mobile=matchMedia('(max-width:800px),(max-aspect-ratio:10/12)');
 const handset=one('#handset'),stripScreen=handset.firstElementChild,stage=one('.journey'),line=one('.line');
 let index=-1,range=0,W=0,H=0,frame=0,ready=false,started=false,trip,gl,renderer,hasAll=false,
   seconds=2.3,px=0,py=0,previousP=-1,forceUpdate=true,lastRail=-1;
 // The opening lift has its own scrub range. All later stops keep their camera coordinates.
 const lift=1.46,travel=6+lift;
 const progress=()=>sat(scrollY/Math.max(1,range));
 const atP=()=>{
   const q=progress()*travel;
   if(q<.68)return q*(.12/.68);
   if(q<lift+.192)return .12+(q-.68)*.072/(lift+.192-.68);
   const p=q-lift;
   if(p<.5)return .192+(.308)*(.1*(p-.192)/.308+.9*((p-.192)/.308)**2);
   // Longer reading time near the two interactive stops, without changing anchors.
   if(p>1.5&&p<3.5){
      const t=p-Math.round(p);
      return p-.56*t*(1-4*t*t)**2;
   }
   return p
 };
 const stacked=()=>mobile.matches&&!(innerWidth>innerHeight&&innerHeight<=565);
 const readout=one('#readout'),repCount=one('#count'),angle=one('#angle'),analysis=one('#analysis'),
       demo=stripScreen.firstElementChild,trainBox=one('.train-box'),reportBox=one('.report-box');
 // Each displayed measurement belongs to that captured demo frame.
 const knees=[90,123,140,156,175,175,159,131,114,91,99,115,126,149];
 const reps=knees.map((k,i)=>{
   if(!i)return demo;
   const shot=new Image();shot.fetchPriority='low';shot.decoding='async';
   shot.src='screens/pose-'+(i+12)+'.webp';
   shot.onload=()=>{if(ready&&atP()<.09){forceUpdate=true;queue()}};
   return shot
 });
 let currentShot=0;
 function exercise(p){
   const wanted=Math.round(sat(p/.064)*13);
   let n=wanted;
   while(n>0&&(!reps[n].complete||!reps[n].naturalWidth))n--;
   if(n!==currentShot){
    stripScreen.firstElementChild.replaceWith(reps[n]);currentShot=n;
   }
   repCount.textContent=n<3?'10':'11';angle.textContent=knees[n]+'°';
 }
 const tinyView=()=>innerHeight<300||innerWidth<280;

 const select=i=>{
  if(index===i&&!forceUpdate)return;
  index=i;links.forEach((a,j)=>{if(j===i)a.setAttribute('aria-current','step');else a.removeAttribute('aria-current')});
  scroll.dataset.jump=i===6?'0':String(i+1);
  hints.textContent=i===6?'처음으로':i===0?(mobile.matches?'밀어서 둘러보기':'스크롤해서 둘러보기'):sections[i+1].dataset.name;
  scroll.setAttribute('aria-label',i===6?'첫 장면으로 돌아가기':'다음 장면, '+sections[i+1].dataset.name);
  if(ready)faces.forEach(({el},j)=>{el.inert=j!==i;if(i===j)el.removeAttribute('aria-hidden');else el.setAttribute('aria-hidden','true')});
 };
 function staticRead(){
   if(ready)return;
   const base=innerHeight*.48;
   let n=0;for(let j=1;j<7;j++)if(sections[j].getBoundingClientRect().top<=base)n=j;
   select(n);forceUpdate=false
 }
 function jump(i,instant=false){
   
   const top=ready?range*(i?i+lift:0)/travel:sections[i].offsetTop;
   window.scrollTo({top,behavior:instant||reduce.matches?'instant':'smooth'});
 }
 links.forEach((a,i)=>a.addEventListener('click',e=>{if(!e.metaKey&&!e.ctrlKey){e.preventDefault();jump(i)}}));
 // The logo returns to the homepage. The first dot still restarts the trip.
 scroll.onclick=()=>{
   if(ready&&index===0&&atP()<.179){
     const stop=atP()<.145?1.18:1.57;
     window.scrollTo({top:range*stop/travel,behavior:'smooth'});
   }else jump(Number(scroll.dataset.jump))
 };

  // The picker lists exercises a person can choose, not the automatic detection subset.
 const catalog=one('#exerciseList'),groups=all('#exerciseList .groups button');
 function chooseGroup(b){
   for(const item of groups){
     item.setAttribute('aria-pressed',String(item===b));
     document.getElementById(item.getAttribute('aria-controls')).hidden=item!==b
   }
   one('#exerciseList h3').textContent=b.querySelector('span').textContent+' · '+b.querySelector('small').textContent;
 }
 function openCatalog(){
   if(!catalog.showModal){location.href='screens/catalog.webp';return}
   catalog.showModal();catalog.scrollTop=0
 }
 groups.forEach(b=>b.onclick=()=>chooseGroup(b));
 chooseGroup(groups[0]);
 all('[data-catalog]').forEach(b=>b.onclick=openCatalog);
 catalog.addEventListener('click',e=>{
   if(e.target!==catalog)return;
   const r=catalog.getBoundingClientRect();
   if(e.clientX<r.x||e.clientX>r.right||e.clientY<r.y||e.clientY>r.bottom)catalog.close()
 });

 // Illustrative village states with no identity or activity data from a live account.
 const badges=all('.tags button'),activities=['걷기','요가','러닝'];
 let selected=0;
 function showActivity(j){
   selected=j;
   badges.forEach((b,i)=>{
     b.setAttribute('aria-pressed',String(i===j));
     b.parentElement.classList.toggle('picked',i===j);
   });
   one('.presence strong').textContent=badges[j].textContent+' · '+activities[j]+' 중';
 }
 badges.forEach((b,i)=>{
   b.onclick=()=>showActivity(i);
   b.setAttribute('aria-label', b.textContent+' 운동 보기')
 });
 one('#swapFriend').onclick=()=>showActivity(selected===0?1:0);
 showActivity(2);
 const coachLink=one('.coach-link'),headline=one('#heading0'),summary=one('#start .intro p');
 const squat=[headline.innerHTML,summary.innerHTML,coachLink.querySelector('span').textContent];
 const routine=['내 체형에 맞는<br><span>운동을 골라요</span>', '체형 분석 결과를 바탕으로 운동을 추천해요.<br>루틴을 골라 AI 코치와 시작해요.','체형 분석 · 맞춤 루틴'];
 let previousIntro=-1;
 function coachCopy(p,still=false){
   const step=still?2:Number(p>=.145);
   if(previousIntro!==step){
      const [title,text,label]=step===1?routine:squat;
      headline.innerHTML=title;
      summary.innerHTML=still?'운동 횟수와 자세를 확인하고<br>체형 분석에 맞는 운동을 골라요.':text;
      coachLink.querySelector('span').textContent=still?'자세 코칭 · 체형 분석':label;
      coachLink.setAttribute('aria-label',coachLink.querySelector('span').textContent+' 시연 보기');
      if(still) coachLink.dataset.focus='pose';
      previousIntro=step
   }
   const fade=still?1:.32+.68*sm(Math.abs(p-.145)/.005);
   for(const el of [headline,summary,coachLink]){
     el.style.opacity=fade;
     el.style.transform='translateY('+((step?1:-1)*(1-fade)*9)+'px)'
   }
 }

 function updateCopy(p,i,u,x,y,size){
   coachCopy(p);
   if(i===0&&p<.5){
     const next=p<.145?'체형 분석':p<.179?'맞춤 루틴':sections[1].dataset.name;
     scroll.setAttribute('aria-label','다음 장면, '+next);
     hints.textContent=p<.062?(mobile.matches?'밀어서 둘러보기':'스크롤해서 둘러보기'):next
   }
   for(let j=0;j<7;j++){
     const {el,text,graphics,shade}=faces[j],d=j-i-u,delta=Math.abs(d);
     el.style.visibility=delta<.6?'visible':'hidden';
     if(delta>=.6)continue;
     const fade=Math.max(j===3?sm((p-3.085)/.158):0,sm((delta-.016)/(mobile.matches?.11:.162)));
     text.inert=fade>.78;graphics.inert=delta>.22;
     text.style.transform='translate3d('+(mobile.matches?0:(j%2?1:-1)*Math.min(.17,delta)*W*.45)+'px,'+H*(mobile.matches?.16*Math.abs(d):.35*d)+'px,0)';
     text.style.opacity=1-fade;
     graphics.style.opacity=j===3?1-sm((Math.abs(p-3)-.066)/.104):1-sm((delta-.045)/.22);
     graphics.style.transform=(j===3||j===4)?'none':'perspective(1200px) translate3d('+((j%2?-33:33)*d)+'%,'+(104*d)+'%,0) rotateX('+(-38*d)+'deg) scale('+(1+.26*delta)+')';
     shade.style.opacity=(1-fade)*.5;
     if(j===0)glow.style.opacity=1-fade
   }
   const q=phonePath(p,stacked());
   handset.hidden=!q.active;
   if(q.active){
     handset.style.opacity=q.opacity;
     handset.inert=q.opacity<.55;
     const hx=x+q.x*size,hy=y+q.y*size;
     handset.style.transform='translate3d('+hx+'px,'+hy+'px,0) translate(-50%,-50%) perspective(1100px) rotateX('+q.rx+'deg) rotateY('+q.ry+'deg) rotateZ('+q.roll+'deg) scale('+q.zScale+')';
     stripScreen.style.transform='translate3d(0,'+(-100*q.screen)+'%,0)';
     const n=Math.round(q.screen);
     handset.dataset.show=n<5?'pose,sets,rep,alignment,routine':n<7?'meal,bibimbap-review,today':'catalog';
     handset.dataset.focus=['pose','sets','rep','alignment','routine','meal','bibimbap-review','catalog'][n];
     handset.setAttribute('aria-label',['AI 자세 코칭 시연','세트 리포트','동작 다시보기','체형 분석','맞춤 루틴','식단 사진 선택','AI 분석','운동 50종 목록'][n]+' 확대');
     if(n<5)coachLink.dataset.focus=handset.dataset.focus;
     if(n===0)exercise(p);
     if(n>0&&currentShot!==13)exercise(.064);
     readout.hidden=p>.27;
     if(!readout.hidden){
       const tiny=stacked();
       readout.style.transform='translate3d('+(hx+size*(tiny?.32:.235))+'px,'+(hy+size*(tiny?.303:.315))+'px,0) translate(-50%,-50%)';
       readout.style.opacity=1-sm((p-.203)/.067);
       trainBox.hidden=n!==0;reportBox.hidden=n===0;
       reportBox.querySelector('.metric span').textContent=n<3?'스쿼트 시연':'체형 분석 예시';
       analysis.textContent=['','세트 리포트','동작 다시보기','내 체형 리포트','맞춤 운동 루틴'][n]
     }
   }else readout.hidden=true;

   coins.textContent='+'+Math.round(10*sm((p-3.53)/.47));
   feed.style.transform='translateY('+(11*(1-sm((p-4.69)/.33)))+'%) rotate('+lerp(7,3,sm((p-4.68)/.32))+'deg)';
   group.style.transform='translateY('+(9*(1-sm((p-4.55)/.33)))+'%) rotate(-8deg)';
 }

 const path=one('#pass'),lanes=all('#pass path'),clouds=all('#cloudbank img'),flight=one('#flying'),guide=one('#guide');
 const compact=()=>mobile.matches&&innerHeight>innerWidth;
 const skyAt=(w,h,i,layer=0)=>'<svg width="100%" height="100%" viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="none" aria-hidden="true">'+terrain(w,h,i,layer,compact())+'</svg>';
 function layoutStatic(){
   for(let j=0;j<7;j++)sections[j].querySelector('.light').innerHTML=skyAt(innerWidth,Math.max(560,innerHeight),j)
 }
 const flies=['vapor','mist','leaf','pine','vapor','mist'].map((src,j)=>{
   const e=new Image();e.src=src+'.webp';e.alt='';flight.append(e);return e
 });
 function scenery(){
    sky.innerHTML=faces.map((e,j)=>skyAt(W,H,j,1)).join('');
    sky.children[0].style.visibility='visible';
    lastRail=-1
 }
 function rideSky(r,x,y,size){
    const {i,u,bend,p}=r;
    if(lastRail!==i){
      Array.from(sky.children).forEach((el,j)=>{el.style.visibility=j===i||j===i+1?'visible':'hidden';el.style.opacity=j===i?1:0});
      lastRail=i
    }
    sky.children[i+1].style.opacity=u;
    const strip=forestBridge(r,W,H,x,y,size);
    path.style.opacity=strip.opacity;
    if(strip.opacity>0){
      lanes[1].setAttribute('stroke',strip.tint);
      lanes.forEach((a,n)=>{
        a.setAttribute('d',strip.d);a.setAttribute('stroke-width',n===2?strip.width*.044:strip.width+(n?0:size*.012));
      });
      lanes[2].setAttribute('stroke-dasharray',strip.width*.15+' '+strip.width*.19);lanes[2].setAttribute('stroke-dashoffset',strip.offset)
    }
    line.style.transform='scaleX('+progress()+')';
    body.style.setProperty('--wash',sm((bend-.08)/.34))
    for(const [n,c] of clouds.entries()){
      let amt=(n===1?1:-1);
      c.style.transform='translate3d('+(amt*(Math.sin(p*4+n)*12+px*6)+Math.sin(seconds*.32)*4)+'%, '+(9*Math.sin(p*5+n)+2*py)+'%,0)';
      c.style.opacity=(.22+.69*bend)*(compact()?.62:1)
    }
    flies.forEach((el,n)=>{
      const angle=n%2?1:-1;
      const a=n<2?i===2||i===5:n<4?i===1||i===3:i===0||i===4;
      const life=u*1.5-.15-(n%2)*.26;
      if(!a||life<0||life>1){el.style.visibility='hidden';return}
      el.style.visibility='visible';
      const k=(n===2||n===3?.38:.49),sx=size*k, xx=W*(n%2?1:0)-sx*.5+angle*(n===2||n===3?.20-.115*Math.sin(life*Math.PI):.065-.17*Math.sin(life*Math.PI))*size;
      el.style.cssText='visibility:visible;width:'+sx+'px;transform:translate3d('+xx+'px,'+lerp(H+sx*.05,-sx,life)+'px,0) rotate('+angle*(life-.35)*18+'deg);opacity:'+Math.min(1,5*bend)
    })
 }

 // Immediate first paint and a scroll-driven no-GPU path. Each sheet contains
 // five projections from the same camera rig. Never wait for a decoded frame
 // to update position, scale, handset, guide, connector, or the document.
 const cache=new Map();
 const slides=faces.map((face,j)=>{
   const el=document.createElement('div'),base=new Image(),a=document.createElement('span'),b=document.createElement('span');
   base.fetchPriority=j===0?'high':'low';if(j!==4)base.src='rail/poster'+j+'.webp';base.alt='';
   el.append(a,b);one('#filmstrip').append(el);
   return {el,base,a,b}
 });
 function requestSheet(j,z){
   if(j===4||hasAll||z< -6||z>5||(j===0&&z<0)||(j===6&&z>=0))return;
   const key=j+'_'+z;
   let entry=cache.get(key);
   if(entry)return;
   const pic=new Image();pic.decoding='async';pic.src='rail/'+key+'.webp';
   entry={pic,ok:false,j,z};cache.set(key,entry);
   const done=()=>{entry.ok=true;if(!hasAll&&cache.has(key))queue()};
   if(pic.decode)pic.decode().then(done).catch(()=>{if(pic.naturalWidth)done()});
   else pic.onload=done;
 }
 function prime(p){
   for(const [key,a] of cache)if(Math.abs(p-a.j-(a.z+.5)/8)>.545)cache.delete(key);
   for(const n of [0,.11,-.11,.22,-.22,.33,-.33]){
     const at=p+n;
     if(at<0||at>6)continue;
     for(const j of [Math.floor(at),Math.ceil(at)])if(Math.abs(at-j)<.695)requestSheet(j,Math.floor((at-j)*8))
   }
 }
 function pose(j,n,poster){
   if(n===0)return [poster.src,-1];
   const z=Math.floor(n/5),best=cache.get(j+'_'+z);
   if(best?.ok)return [best.pic.src,n-z*5];
   let near=[poster.src,-1],limit=Math.abs(n);
   for(const c of cache.values()){
     if(!c.ok||c.j!==j)continue;
     const idx=Math.max(0,Math.min(4,n-5*c.z)),err=Math.abs(5*c.z+idx-n);
     if(err<limit){near=[c.pic.src,idx];limit=err}
   }
   return near
 }
 // Correct the angular gap between consecutive samples as the camera banks.
 const heading=q=>q.bank+Math.sin(q.elevation)*q.turn;
 const angles=Array.from({length:241},(_,i)=>heading(forestRail(i/40)));
 function picture(surface,[src,k],alpha,r,j,n){
    surface.style.opacity=alpha;
    const offset=heading(r)-angles[Math.max(0,Math.min(240,40*j+n))];
    surface.style.transform='rotate('+offset+'rad)';
    if(alpha===0)return;
    if(surface.asset!==src){
      surface.style.backgroundImage='url("'+src+'")';surface.asset=src;
      surface.style.backgroundSize=k<0?'100% 100%':'500% 100%';
    }
    surface.style.backgroundPosition=(k<0?0:k*25)+'% 0'
 }
 function paintFrames(r,x,y,size){
   const {i,p,drop}=r;
   if(p>0||!gl)prime(p);
   slides.forEach(({el},j)=>{if(j!==i&&j!==i+1)el.style.visibility='hidden'});
   for(const {j,x:xx,y:yy,scale,visible} of r.sets){
     const {el,base,a,b}=slides[j], mid=x+xx*size,down=y+yy*size,box=size*scale*1.085;
     if(j===4||!visible||mid+box/2<0||mid-box/2>W||down+box/2<0||down-box/2>H){
       el.style.visibility='hidden';continue
     }
     const pos=Math.max(-30,Math.min(29,(p-j)*40)),low=Math.floor(pos),blend=pos-low;
     const first=pose(j,low,base),second=pose(j,low+1,base);
     const mix=(first[0]===second[0]&&first[1]===second[1])?0:sm((blend-.27)/.46);
     picture(a,first,1-mix,r,j,low);picture(b,second,mix,r,j,low+1);
     el.style.visibility='visible';
     el.style.transform='translate3d('+(mid-box/2+px*size*.009)+'px,'+(down-box/2+py*size*.005)+'px,0) scale('+scale+')';
   }
   const d=size*.8/8.45*drop.k;
   guide.style.width=d+'px';guide.style.transform='translate3d('+(x+drop.x*size-d/2)+'px,'+(y+drop.y*size-d/2)+'px,0) rotate('+(-drop.tilt)+'rad)';
 }


 function draw(){
   if(!ready)return;
   const p=atP();
   seconds=2.3+4*p;
   const railP=p<=.108||p>=.5?p:p<=.20?.108+.10*(p-.108):.1172+(p-.2)*(.5-.1172)/.3;
   const r=forestRail(railP,seconds,3,W/H),{i,u,bend}=r;
   const x=lerp(faces[i].x,faces[i+1].x,u),base=lerp(faces[i].y,faces[i+1].y,u),y=lerp(base,H*.5,mobile.matches?bend**1.48:bend),size=faces[0].w;
   if(p!==previousP||forceUpdate){
     select(Math.round(p));updateCopy(p,i,u,x,y,size);forceUpdate=false;previousP=p;
   }
   rideSky(r,x,y,size);
   if(!hasAll){paintFrames(r,x,y,size);return}
   try{
     trip.update(railP,seconds,3,px,py,size/H,2*x/W-1,1-2*y/H,W/H);
     if(Math.abs(p-3)<.33){
       const t=new THREE.Vector3();
       labels.forEach((b,j)=>{
         t.set(0,1.11,0).applyMatrix4(trip.locals[j].matrixWorld).project(trip.camera);
         b.style.left=(((t.x+1)*W/2-faces[3].x)/size+.5)*100+'%';b.style.top=(((1-t.y)*H/2-faces[3].y)/size+.5)*100+'%'
       })
     }
     renderer.render(trip.scene,trip.camera);
     if(!renderer.info.render.calls||gl.isContextLost())return backup();
     body.classList.remove('sim')
   }catch(e){backup()}
 }
 function tick(){frame=0;if(!document.hidden&&!dialog.open&&!gallery.open&&!catalog.open)draw()}
 function queue(){if(!frame&&ready&&!document.hidden&&!dialog.open&&!gallery.open&&!catalog.open)frame=requestAnimationFrame(tick)}
 function measure(){
   const rect=stage.getBoundingClientRect();W=rect.width;H=rect.height;
   range=Math.max(1,main.offsetHeight-innerHeight);
   faces.forEach(o=>{const r=o.area.getBoundingClientRect();o.w=r.width;o.x=r.x+r.width/2-rect.x;o.y=r.y+r.height/2-rect.y});
   const size=faces[0].w;
   handset.style.width=size*(stacked()?.421:.396)+'px';
   for(const {el} of slides)el.style.width=(size*1.085)+'px';
   scenery();
   if(hasAll){
     renderer.setPixelRatio(Math.min(2,devicePixelRatio||1,1680/Math.max(W,H,1)));
     renderer.setSize(W,H,false)
   }
   forceUpdate=true;
 }
 function backup(){
   hasAll=false;
   body.classList.add('sim');
   labels.forEach(b=>{b.style.left=b.style.top=''});
   if(ready){forceUpdate=true;draw()}
 }
 function quiet(){
   const before=ready;ready=false;cancelAnimationFrame(frame);frame=0;
   body.classList.remove('live','inMotion','opening','sim','across');sky.replaceChildren();
   handset.hidden=true;readout.hidden=true;glow.style.opacity='';
   for(const o of faces){
     o.el.inert=o.text.inert=o.graphics.inert=false;o.el.removeAttribute('aria-hidden');
     for(const el of [o.el,o.text,o.graphics,o.shade])el.removeAttribute('style');
   }
   for(const el of [review,mealCam,feed,group,runner])el.removeAttribute('style');
   review.tabIndex=-1;mealCam.tabIndex=0;
   labels.forEach(b=>{b.style.left=b.style.top=''});
   coachCopy(0,true);coins.textContent='+10';
   layoutStatic();
   if(before)jump(index<0?0:index,true);staticRead()
 }

 function script(url){return new Promise((ok,no)=>{let el=document.createElement('script');el.src=url;el.onload=ok;el.onerror=no;document.head.append(el)})}
 async function model(name){
  const resp=await fetch(name+'.glb.gz');if(!resp.ok)throw Error('model '+resp.status);
  const data=await resp.arrayBuffer();if(new Uint8Array(data)[0]!==31)return data;
  return new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 }
 async function textures(list){
  const out={};
  await Promise.all(list.map(async id=>{const img=new Image();img.src=(typeof id==='number'?'items/':'')+id+'.webp';await img.decode();out[id]=img}));
  return out
 }
 async function boot(){
  if(started||reduce.matches||tinyView())return;
  started=true;
  try{
   const opts={alpha:true,antialias:true,powerPreference:'low-power'};
   gl=canvas.getContext('webgl2',opts)||canvas.getContext('webgl',opts);
   if(!gl)return;
   const [geo,characters]=await Promise.all([model('morning'),textures(['bab_cheer','ttam_run']),script('three.min.js'),script('models.js'),script('path.js')]);
   renderer=new THREE.WebGLRenderer({canvas,context:gl,...opts});renderer.setClearColor(0,0);renderer.shadowMap.enabled=false;
   trip=forestTrip(THREE,geo,characters);
   for(const pic of all(".overlay img"))pic.loading="eager";
   const [village,items]=await Promise.all([model('town'),textures(['bab_meal','ttam_water',10000,1268,1708,1717,1670,1734,261])]);
   trip.finish(village,{...characters,...items});hasAll=true;

   cache.clear();
   if(ready){measure();draw()}
  }catch(err){backup()}
 }
 function changed(){
   if(reduce.matches||tinyView()){quiet();return}
   const old=ready?-1:index;
   ready=true;body.classList.add('live','inMotion');body.classList.toggle('sim',!hasAll);
   measure();
   if(old>0)jump(old,true);
   draw();
   if(!started)boot()
 }
 window.addEventListener('resize',changed,{passive:true});
 window.addEventListener('scroll',()=>{if(ready)queue();else staticRead()},{passive:true});
 window.addEventListener('pointermove',e=>{
   if(ready&&e.pointerType==='mouse'){px=e.clientX/innerWidth*2-1;py=e.clientY/innerHeight*2-1;queue()}
 },{passive:true});
 document.addEventListener('pointerleave',()=>{px=py=0;queue()});
 window.addEventListener('pageshow',()=>{if(!ready)staticRead();else queue()});
 document.addEventListener('visibilitychange',queue);
 for(const el of [gallery,dialog,catalog])el.addEventListener('close',queue);
 canvas.addEventListener('webglcontextlost',ev=>{ev.preventDefault();backup()});
 canvas.addEventListener('webglcontextrestored',()=>{if(trip&&renderer&&trip.locals.length){hasAll=true;if(ready){measure();draw()}}});
 if(reduce.addEventListener)reduce.addEventListener('change',changed);else reduce.addListener(changed);
 review.tabIndex=-1;changed();
})();

