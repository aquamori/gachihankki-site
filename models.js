function getKeeper(TH){
function mats(TH){const M=(c,o={})=>new TH.MeshStandardMaterial({color:c,roughness:.75,...o});
  return {fur:M('#b8783e'),furL:M('#e0ae72'),belly:M('#f4dcb4'),tail:M('#c98a4b'),hat:M('#2f7d4f'),brim:M('#256b42'),leaf:M('#8bc34a'),eye:M('#2b1d12',{roughness:.3}),hi:M('#ffffff',{emissive:new TH.Color('#ffffff'),emissiveIntensity:.6}),
    cheek:M('#f2a3a3'),nose:M('#6b3a1e'),bag:M('#8a5a2b'),strap:M('#5e3b1a'),wood:M('#a0652e'),woodD:M('#6e4220'),gold:M('#f2c14e',{roughness:.35,metalness:.3,emissive:new TH.Color('#8a5a00'),emissiveIntensity:.25}),
    drop:new TH.MeshStandardMaterial({color:'#7cc8ff',roughness:.15,transparent:true,opacity:.92,emissive:new TH.Color('#4aa8ff'),emissiveIntensity:.55}),glow:new TH.MeshBasicMaterial({color:'#bfe6ff',transparent:true,opacity:.35,depthWrite:false})}}

/* 숲지기 도토리: 초록 모자를 쓰고 가방을 멘 다람쥐 (마을 다람쥐보다 크고 서 있어요) */
function keeper(TH,X){const g=new TH.Group(),body=new TH.Group();g.add(body);
  const add=(geo,m,p,x,y,z,s)=>{const o=new TH.Mesh(geo,m);o.position.set(x,y,z);if(s)o.scale.set(...s);o.castShadow=true;p.add(o);return o};
  const sph=(r,w=16,h=12)=>new TH.SphereGeometry(r,w,h);
  add(sph(.36),X.fur,body,0,.5,0,[1,1.15,.9]);add(sph(.25),X.belly,body,0,.47,.17,[1,1.1,.7]);
  const head=new TH.Group();head.position.set(0,1.02,.02);body.add(head);
  add(sph(.3),X.fur,head,0,0,0,[1.05,.95,.95]);add(sph(.17),X.furL,head,0,-.08,.2,[1.1,.75,.7]);
  for(const s of[-1,1]){add(new TH.ConeGeometry(.08,.2,10),X.fur,head,s*.19,.27,-.02).rotation.z=-s*.35;add(sph(.045,10,8),X.eye,head,s*.11,.04,.26);add(sph(.014,6,6),X.hi,head,s*.1+.012,.06,.3);add(sph(.055,10,8),X.cheek,head,s*.19,-.07,.21,[1,.7,.5])}
  add(sph(.04,8,6),X.nose,head,0,-.03,.33);
  /* 모자와 잎 */const hat=new TH.Group();hat.position.set(0,.22,0);hat.rotation.x=-.12;head.add(hat);add(new TH.CylinderGeometry(.34,.34,.04,24),X.brim,hat,0,0,0);add(new TH.SphereGeometry(.22,18,10,0,Math.PI*2,0,Math.PI/2),X.hat,hat,0,.01,0,[1,.85,1]);
  const lf=add(sph(.07,10,6),X.leaf,hat,.1,.2,-.02,[.6,.35,1.4]);lf.rotation.z=.7;
  /* 팔·발 */const arms=[];for(const s of[-1,1]){const a=add(sph(.08,10,8),X.fur,body,s*.3,.62,.12,[.8,1.4,.8]);a.userData.s=s;arms.push(a);add(sph(.11,10,8),X.fur,body,s*.17,.12,.12,[1,.6,1.3])}
  /* 꼬리 */const tail=new TH.Group();tail.position.set(0,.35,-.3);body.add(tail);add(sph(.24),X.tail,tail,0,.28,-.14,[.8,1.25,.75]);add(sph(.2),X.tail,tail,0,.68,-.08,[.75,1.05,.7]);add(sph(.13),X.furL,tail,0,.86,.02,[.7,.8,.6]);
  /* 가방 */add(new TH.BoxGeometry(.22,.17,.08),X.bag,body,.22,.42,.24).rotation.z=.15;const st=add(new TH.TorusGeometry(.33,.018,6,24,Math.PI*.95),X.strap,body,0,.55,.1);st.rotation.set(-.2,0,2.2);
  const sh=new TH.Mesh(new TH.CircleGeometry(.42,20),new TH.MeshBasicMaterial({color:0,transparent:true,opacity:.16,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.y=.03;g.add(sh);
  g.scale.setScalar(2.1);return {g,body,head,tail,arms}}


return keeper(TH,mats(TH))
}
function getPicnic(TH,snacks=true){
 const M=(c,ro=.7,o={})=>new TH.MeshStandardMaterial({color:new TH.Color(c).convertSRGBToLinear(),roughness:ro,metalness:0,...o});
 const add=(g,m,p,x=0,y=0,z=0)=>{const o=new TH.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);return o};
 const box=(w,h,d,m,p,x,y,z)=>add(new TH.BoxGeometry(w,h,d),m,p,x,y,z),cyl=(r1,r2,h,m,p,x,y,z,seg=16)=>add(new TH.CylinderGeometry(r1,r2,h,seg),m,p,x,y,z);
const ns=o=>{o.castShadow=false;return o},g=new TH.Group();
box(1.6,.08,.8,M('#b07a45',.6),g,0,.75,0);for(const s2 of [-.6,.6])box(.08,.75,.7,M('#8b5e34',.6),g,s2,.37,0);for(const s2 of [-.65,.65])box(1.6,.06,.3,M('#b07a45',.6),g,0,.45,s2);
if(snacks){  ns(cyl(.06,.06,.2,M('#e11d48',.4),g,.4,.88,0,10));ns(add(new TH.SphereGeometry(.07,8,6),M('#ef4444',.4),g,-.3,.84,.1));ns(add(new TH.SphereGeometry(.07,8,6),M('#facc15',.4),g,-.42,.84,-.05));}
return g
} function unpack(T,glb,scene){
  const dv=new DataView(glb);
  if(dv.getUint32(0,true)!==0x46546c67||dv.getUint32(4,true)!==2)throw Error('glb2');
  const jsonSize=dv.getUint32(12,true), dataStart=jsonSize+28;
  const doc=JSON.parse(new TextDecoder().decode(new Uint8Array(glb,20,jsonSize)));
  const get=(i,Ctor,stride)=>{
   const a=doc.accessors[i],v=doc.bufferViews[a.bufferView];
   return new Ctor(glb,dataStart+v.byteOffset,a.count*stride)
  };
  const unlit=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true});
  const items={};
  for (const {name,mesh,scale} of doc.nodes){
    const prim=doc.meshes[mesh].primitives[0], geo=new T.BufferGeometry();
    let p=get(prim.attributes.POSITION,Int16Array,4);
    let pos=new Float32Array(3*p.length/4);
    for(let i=0;i<p.length;i+=4){
      for(let j=0;j<3;j++)pos[3*i/4+j]=p[i+j]*scale[j];
    }
    geo.setAttribute('position',new T.BufferAttribute(pos,3));
    geo.setAttribute('color',new T.InterleavedBufferAttribute(new T.InterleavedBuffer(get(prim.attributes.COLOR_0,Uint8Array,4),4),3,0,true));
    geo.setIndex(new T.BufferAttribute(get(prim.indices,Uint16Array,1),1));
    let obj=new T.Mesh(geo,unlit);obj.name=name;items[name]=obj;scene.add(obj)
  }
  return items
 }
 function figure(T,scene,img,x,z,y,h){
  const tex=new T.Texture(img);tex.needsUpdate=true;tex.minFilter=T.LinearFilter;
  const geo=new T.PlaneGeometry(h*img.width/img.height,h);
  geo.translate(0,h/2,0);
  const obj=new T.Mesh(geo,new T.MeshBasicMaterial({map:tex,transparent:true,alphaTest:.07,depthWrite:false}));
  obj.position.set(x,y,z);scene.add(obj);
  return {x,y,z,obj}
 }
 function droplet(T,scene){
   // Revolve the right half of the app's forest.js water-drop icon about x=24.
   const curve=new T.CubicBezierCurve(new T.Vector2(0,25),new T.Vector2(6,15),new T.Vector2(13,9),new T.Vector2(13,0));
   const points=curve.getPoints(18);
   for(let i=1;i<=19;i++)points.push(new T.Vector2(13*Math.cos(i*Math.PI/38),-13*Math.sin(i*Math.PI/38)));
   points.forEach(p=>{p.y-=6;p.multiplyScalar(.0195)});
   const geo=new T.LatheGeometry(points.reverse(),44);
   const obj=new T.Mesh(geo,new T.ShaderMaterial({
    vertexShader:'varying vec3 n; void main(){ n=normalMatrix*normal; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 n;
    void main(){
     vec3 a=normalize(n);float f=pow(1.-abs(a.z),1.6);
     vec3 k=mix(vec3(.045,.61,.84),vec3(.24,.91,.965),smoothstep(-.55,.85,a.y));
     k+=vec3(.3,.23,.1)*pow(max(0.,dot(a,normalize(vec3(.1,-.7,.68)))),10.);
     k=mix(k,vec3(.84,1.,1.),f*.93);
     k+=vec3(.78)*smoothstep(.96,.989,dot(a,normalize(vec3(-.41,.42,.81))));
     k+=.52*smoothstep(.991,.998,dot(a,normalize(vec3(-.61,.15,.78))));
     gl_FragColor=vec4(k,1.);
    }`
   }));
   scene.add(obj);return obj
 }
// The exact four joint pivots and vertex ranges from makeAvatar for town.glb.gz (1,107,802 bytes).
// Pass one avatar mesh and a sine phase in radians or set intensity to 0 for rest.
// Returns the vertical lift to add to the mesh's foot Y coordinate.
function avatarWalk(mesh,phase,intensity=1){
  const p=mesh.geometry.attributes.position;
  if(![4027,3871,4352].includes(p.count))return 0;
  const state=mesh.userData,src=state.idleXYZ||(state.idleXYZ=p.array.slice()),dst=p.array;
  const k=Math.sin(phase)*intensity;
  if(state.lastStride!==k){
    const move=(from,to,pivot,angle)=>{
      const c=Math.cos(angle),s=Math.sin(angle);
      for(let i=from*3;i<to*3;i+=3){
        const y=src[i+1]-pivot,z=src[i+2];
        dst[i+1]=pivot+c*y-s*z;dst[i+2]=s*y+c*z;
      }
    };
    move(0,754,.2340448,.6*k);move(754,1508,.2340448,-.6*k);
    move(1930,2216,.42979136,-.55*k);move(2216,2502,.42979136,.55*k);
    p.updateRange.offset=0;p.updateRange.count=7506;p.needsUpdate=true;
    state.lastStride=k;
  }
  return Math.abs(k)*.0186
}

// Let the village avatar lift both arms. Original model, with pivots at the shoulders.
function villageStretch(mesh, phase) {
 const pos=mesh.geometry.attributes.position;
 if(pos.count!==3871)return 0;
 const src=mesh.userData.idleXYZ||(mesh.userData.idleXYZ=pos.array.slice());
 const a=1.38+.50*Math.sin(phase), c=Math.cos(a);
 for(const side of [-1,1]){
   const start=side<0?1930:2216, pivot=side*.134, sin=Math.sin(a*side);
   for(let j=start*3;j<(start+286)*3;j+=3){
     const x=src[j]-pivot,y=src[j+1]-.43;
     pos.array[j]=pivot+c*x-sin*y;
     pos.array[j+1]=.43+sin*x+c*y
   }
 }
 pos.updateRange.offset=1930*3;pos.updateRange.count=572*3;pos.needsUpdate=true;
 return 0
}
