// Screen coordinates are fractions of a single stage square, positive y points down.
// Track, scrub, keyboard navigation and the software renderer share this rail.
function forestRail(p,time=0,opening=3,aspect=1) {
 const {sin,cos,PI}=Math,sat=x=>Math.min(1,Math.max(0,x)),smooth=x=>(x=sat(x),x*x*(3-2*x)),mix=(a,b,t)=>a+(b-a)*t;
 const i=Math.min(5,Math.max(0,Math.floor(p))),f=p-i,t=sat(f),
       u=.12*t+.88*t*t*t*(10-15*t+6*t*t),bend=sin(PI*u)**1.32,crest=bend*bend;
 const at=a=>mix(a[i],a[i+1],u),pulse=a=>a[i]*bend;
 const x0=[.21,-1.48,1.40,1.38,1.65,1.12,.45], y0=[2.43,2.99,2.7,3.05,2.5,2.59,2.65];
 const first=smooth(opening/1.56), close=i===3?smooth((p-3)/.24)*(1-u)**3:0;
 const pitch=at([.348,1.29,.53,.75,.47,.35,.24])-.079*(1-first)+.041*sin(p*PI*2)-.25*close;
 const heading=at([0,.01,.13,-.155,-.04,-.205,.05])-.21*(1-first)+sin(p*PI*2)*.163;
 const elevation=mix(pitch,[1.49,1.52,1.544,1.22,.89,.72][i],bend);
 const turn=heading+pulse([-.73,.65,-1.05,.70,-.61,.53]);
 const bank=sin(2*PI*u)*[.13,-.19,.22,-.165,.085,-.12][i];
 const distance=mix(24,[12,15,11.8,13.3,15,13][i],bend);
 const zoom=(.94+.06*first)*at([1.013,.995,1.01,1.01,1,1,1.026])*(1+.32*close+.051*sin(2*PI*p)+pulse([.61,.59,.91,.7,.5,.59]));
 const lean=pulse([.78,-1.02,.20,-.86,.69,-.64])+.24*sin(2*PI*u);
 const gap=[.994,.984,1.016,.994,.902,.934][i],ax=sin(lean)*gap,ay=cos(lean)*gap;
 const narrow=1-smooth((aspect-.55)/.4);
 const sets=[i,i+1].map(j=>{
   const r=j-i-u;
   return {j,x:r*ax*zoom*(1-.32*narrow*bend),y:r*ay*zoom+(1.7+.65*narrow)*r**12*Math.sign(r),scale:zoom*(1-.21*r*r*bend),depth:r*.65*bend,visible:Math.abs(r)<.99999}
 });
 const fall=sat(opening/.77),dx=at(x0)/8.45,dy=-(at(y0)+2.69*(1-fall*fall)+.42*sin(sat((opening-.77)/.53)*PI))/8.45;
 const drop={x:dx*(1-bend)+.092*sin(2*PI*p)+bend*[0,.232,-.04,.03,-.02,0][i],
  y:dy*(1-bend)-.022*bend+.062*sin(2*PI*p)+.066*sin(2*PI*u)*bend,
  k:at([1.18,1.06,.99,1,1.14,1.09,1.14])+crest*[1.3,.74,1.46,1.18,1.22,1.44][i],tilt:.145*sin(p*PI*2)-lean*.48};
 if(i===1){const arc=smooth((f-.02)/.32)*(1-smooth((f-.34)/.17));drop.y-=arc*.186;drop.x-=arc*.094;
   const around=smooth((f-.128)/.115)*(1-smooth((f-.422)/.078));
   drop.y=mix(drop.y,-.373-.014*Math.sin(around*PI),around);drop.x+=.059*around}
 if(i===0)drop.x+=.145*sin(PI*smooth((f-.075)/.405));
 // Make space for the foreground phone without interrupting the guide's flight.
 if(i===0){
   const near=1-smooth((f-.106)/.34),a=sets[0];
   a.x+=near*.179;a.y+=near*.059;a.scale*=1-.29*near;
   drop.x+=.177*near;drop.y+=.080*near;
 }
 return {p,i,u,t,bend,crest,elevation,turn,bank,distance,zoom,close,sets,drop,first}
}

// Single ribbon following the projected camera. Both ends are hidden under the turf.
function forestBridge(r,w,h,x,y,s){
 const {sets:[a,b],bend,u,drop,i}=r,pt=(dx,dy)=>[(x+dx*s).toFixed(1),(y+dy*s).toFixed(1)].join(' ');
 const dx=b.x-a.x,dy=b.y-a.y;
 const d='M'+pt(a.x,a.y)+' C'+pt(a.x+dx*.18,a.y+dy*.27)+' '+pt(drop.x-dx*.29-.13*bend,drop.y-dy*.22)+' '+pt(drop.x,drop.y)+' C'+pt(drop.x+dx*.29+.13*bend,drop.y+dy*.22)+' '+pt(b.x-dx*.25,b.y-dy*.25)+' '+pt(b.x,b.y);
 return {d,width:Math.max(1,s*(.037+.058*bend)),offset:-(u*2.33+.4)*s,opacity:Math.max(0,Math.min(1,(bend-.06)*1.8)),tint:['#31885c','#348755','#19765e','#27845c','#228360','#30795c'][i]}
}
const forestSky=[['#a4e1eb','#ffffe9','#e4f2b7','#9bce7a'],['#f6bc74','#fff5d6','#ffdd93','#ef9957'],['#98dbb4','#f5ffd9','#c5e785','#78bd6a'],['#70cfd8','#e3faff','#81d6c5','#61c2a5'],['#ffd481','#fffbd9','#e4ee8f','#aec366'],['#ffbb8c','#fff2d6','#ffd78e','#eca865'],['#ff9979','#ffedc2','#ffd076','#f69368']];
function terrain(w,h,j,phase=0,compact=false){
 const [a,b,c,d]=forestSky[j],id='s'+phase+'g'+j,rev=j%2?1:0;
 const shape=(y,t,shift)=>'M0 '+h+'V'+y+' C'+.36*w+' '+(y+t)+' '+.48*w+' '+(y-t)+' '+w+' '+(y+shift)+' V'+h+'Z';
 const mirror=rev?'translate('+w+' 0) scale(-1 1)':'',base=h*(compact?.386:.736),rise=(compact?.135:.195)*h;
 const grad=(n,col1,col2,y='100%')=>'<linearGradient id="'+id+n+'" x2="0%" y2="'+y+'"><stop stop-color="'+col1+'"/><stop offset="1" stop-color="'+col2+'"/></linearGradient>';
 return '<g transform="'+mirror+'"><defs>'+grad('sky',a,b,compact?'52%':'83%')+grad('hill',c,'#fffdf4',compact?'42%':'118%')+grad('near',d,'#fffdf5',compact?'44%':'115%')+'<radialGradient id="'+id+'sun"><stop stop-color="#fffada"/><stop offset="1" stop-color="#fff9cd" stop-opacity="0"/></radialGradient><linearGradient id="'+id+'wash"><stop stop-color="#fffcf0"/><stop offset="1" stop-color="#fffdf1" stop-opacity="0"/></linearGradient></defs>'+
 '<rect width="'+w+'" height="'+h+'" fill="url(#'+id+'sky)"/><ellipse cx="'+w*.72+'" cy="'+h*.34+'" rx="'+w*.5+'" ry="'+h*.49+'" fill="url(#'+id+'sun)" opacity=".86"/>'+
 '<path d="'+shape(base+.04*h,-rise,-rise*.75)+'" fill="'+c+'" opacity=".46"/><path d="'+shape(base+.01*h,rise*.86,-rise*.95)+'" fill="url(#'+id+'hill)"/>'+
 '<path d="'+shape(base+rise*.62,rise*.63,-rise*.48)+'" fill="url(#'+id+'near)" opacity=".68"/>'+
 (compact?'':'<rect width="'+w*.71+'" height="'+h+'" fill="url(#'+id+'wash)" opacity=".87"/>')+'</g>'
}



// One phone moves through the exercise demo, meal capture and exercise picker.
// Angles and screen offsets are pure functions of scroll distance, in both directions.
function phonePath(p,portrait) {
 const sat=q=>Math.min(1,Math.max(0,q)),sm=q=>(q=sat(q),q*q*(3-2*q));
 const lift=sm(p/.12),fly=sm((p-.20)/.62),turn=Math.sin(fly*Math.PI);
 const passOver=sm((p-1.13)/.13)*(1-sm((p-1.39)/.137));
 const out=sm((p-2.09)/.45),pass=sm((p-1.08)/.83),top=Math.sin(pass*Math.PI);
 const first=(portrait?-.196:-.227)+.035*lift;
 const height=portrait?.045:0;
 const screen=sm((p-.062)/.017)+sm((p-.107)/.026)+sm((p-.139)/.012)+sm((p-.168)/.012)+sm((p-.445)/.219)+sm((p-.985)/.21)+sm((p-1.38)/.29);
 return {active:p<2.52,x:first*(1-fly)+.204*fly-.444*pass-.088*top-.13*out-.066*turn,
   y:height+(portrait?.012:-.003)*fly+.038*passOver-.014*pass-.45*out+.013*top+.044*turn,
   zScale:((portrait?1.05:1)+.016*lift)*(1-fly)+fly*(1-.31*turn-.64*out+.018*top-.115*passOver),
   rx:29*turn+15*top-48*out,ry:-4+lift*4+29*turn-21*Math.sin(2*pass*Math.PI)-19*out,
   roll:(-5+4*lift)*(1-fly)+4*fly-8*pass-26*out-12*turn,
   screen,opacity:1-sm((p-2.21)/.255)}
}

function runFraction(p){const x=Math.max(0,Math.min(1,(p-1.56)/.44));return x*x*(3-2*x)}
