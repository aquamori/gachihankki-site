/* All seven stops share one camera, a world-space rail and one guide drop.
   Morning geometry and village scenery are the app meshes with light baked in. */
function forestTrip(T, morning, mainImages) {
 const scene=new T.Scene(), camera=new T.PerspectiveCamera(26,1,.08,120);
 const {sin,cos,PI}=Math, sat=x=>Math.max(0,Math.min(x,1)), sm=x=>(x=sat(x),x*x*(3-2*x)), lerp=(a,b,u)=>a+(b-a)*u;
 const v=(x,y,z)=>new T.Vector3(x,y,z);
 const branch=g=>{let o=new T.Group();g.add(o);return o};
 const stages=Array.from({length:7},()=>branch(scene));
 const [gate,kitchen,track,plaza,yard,meet,sunset]=stages;
 const woods=unpack(T,morning,gate);
 const actors=[],trees=[],shadows=[],wave=[];
 const bead=droplet(T,scene);bead.name='guide';
 const copies=(g,rx,shade)=>{
   let out={};
   for(const [n,model] of Object.entries(woods))if(rx.test(n)){
     let o=model.clone();g.add(o);out[n]=o;
     if(n==='land'){
       const geo=o.geometry=model.geometry.clone(),attr=geo.attributes.color,c=attr.data.array;
       for(let j=0;j<attr.count;++j)if(geo.attributes.position.getY(j)>-.025){
         let w=.51*Math.min(1,Math.max(0,(166-c[j*4+1])/90));
         for(let t=0;t<3;t++)c[j*4+t]=lerp(c[j*4+t],[153,197,79][t],w)
       }
     }
     if(shade){o.material=model.material.clone();o.material.color.setRGB(...shade)}
   }
   return out
 };
 const pose=(g,img,x,y,z,h)=>{let a=figure(T,g,img,x,z,y,h).obj;actors.push(a);return a};
 let bab=pose(gate,mainImages.bab_cheer,-.97,.005,1,1.88), ttam=pose(gate,mainImages.ttam_run,.88,.099,1.17,2.08);
 const contact=(g,x,y,z,w,d,opacity=.21)=>{
    let o=new T.Mesh(new T.CircleGeometry(1,32),new T.MeshBasicMaterial({color:0x203b25,transparent:true,opacity,depthWrite:false,side:T.DoubleSide}));
    o.rotation.x=-PI/2;o.position.set(x,y,z);o.scale.set(w,d,1);g.add(o);shadows.push(o);return o
 };
 const light=(group,linear=false)=>{
   group.updateMatrixWorld(true);
   const l=v(-.45,.82,.55).normalize(),n=v(),normalMat=new T.Matrix3();
   group.traverse(o=>{
     if(!o.isMesh||o.material.transparent)return;
     const geo=o.geometry=o.geometry.clone(),count=geo.attributes.position.count;
     let c=o.material.color.clone();if(linear)c.convertLinearToSRGB();
     const data=new Float32Array(3*count);
     normalMat.getNormalMatrix(o.matrixWorld);
     for(let i=0;i<count;i++){
       n.fromBufferAttribute(geo.attributes.normal,i).applyMatrix3(normalMat).normalize();
       let f=.81+.17*n.y+.265*Math.max(0,n.dot(l));
       data.set([Math.min(1,c.r*f+.034),Math.min(1,c.g*f+.021),Math.min(1,c.b*f+.012)],i*3);
     }
     geo.setAttribute('color',new T.BufferAttribute(data,3));o.material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
   })
 };
 function ribbon(points,width,color,y,order){
   const curve=new T.CatmullRomCurve3(points.map(p=>v(p[0],y,p[1]))),coords=[],faces=[];
   for(let i=0;i<=100;i++){
     const p=curve.getPointAt(i/100),d=curve.getTangentAt(i/100).multiplyScalar(width/2),j=2*i;
     coords.push(p.x-d.z,y,p.z+d.x,p.x+d.z,y,p.z-d.x);
     if(i)faces.push(j-2,j-1,j,j,j-1,j+1)
   }
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(coords,3));geo.setIndex(faces);
   const m=new T.Mesh(geo,new T.MeshBasicMaterial({color,side:T.DoubleSide}));m.renderOrder=order;track.add(m);return {m,curve}
 }
 let got=false,runner,meal,guests=[],locals=[],road,k,bar,dropShop,lowSun;
 function finish(town,images){
   if(got)return;
   const land=unpack(T,town,plaza);
   const grass=copies(kitchen,/^(land|bush|plants|flowers|herbs|daisies)$/);Object.values(grass).forEach(a=>a.position.y=-1.65);
   const table=getPicnic(T,false);table.position.set(-.21,-2.35,0);table.scale.setScalar(3.16);table.rotation.y=-.24;
   kitchen.add(table);light(table,true);
   let floor=new T.Texture(images[1268]);floor.needsUpdate=true;
   let top=new T.Mesh(new T.PlaneGeometry(1.599,.797),new T.MeshBasicMaterial({map:floor}));
   top.rotation.x=-PI/2;top.position.y=.791;table.add(top);
   const snack=(id,x,z,h)=>{contact(table,x,.794,z,h*.48,h*.15,.17);return pose(table,images[id],x,.799,z,h)};

   let bowl=new T.Texture(images[10000]);bowl.needsUpdate=true;bowl.offset.set(.095,.088);bowl.repeat.set(.821,.83);
   let rice=new T.Mesh(new T.CircleGeometry(.344,80),new T.MeshBasicMaterial({map:bowl}));rice.rotation.x=-PI/2;rice.position.set(-.237,.802,-.038);table.add(rice);
   contact(table,-.226,.799,-.023,.36,.359,.27);snack(1708,-.672,-.145,.136);snack(1717,-.677,.26,.22);snack(1670,.04,.305,.084);snack(1734,.162,-.17,.064);
   // Use the original billboard turned upright over the bench.
   meal=pose(kitchen,images.bab_meal,-1.24,.68,2.47,2.33);
   contact(kitchen,-1.24,.08,2.5,.72,.26);
   const ridge=copies(track,/^(land|bush|plants|flowers|herbs|fir1|fir5|oak3|oak1|oak2|cloud1|cloud2)$/);
   ridge.oak1.scale.setScalar(.82);ridge.oak1.position.x+=.35;
   ridge.fir5.scale.setScalar(.72);ridge.fir5.position.x-=.48;
   ridge.land.material=ridge.land.material.clone();ridge.land.material.color.setRGB(.95,1.01,1.04);
   const way=[[-.94,-1.94],[.61,-1.75],[1.76,-1.12],[.77,-.37],[.05,.3],[.35,1.04],[1.32,1.53],[2.34,1.43],[2.84,.85]];
   ribbon(way,.62,0xf7db99,.032,1);
   ribbon(way,.142,0xfff7db,.055,2);road=ribbon(way,.081,0x058366,.067,3);
   runner=pose(track,mainImages.ttam_run,1.35,.16,.6,2.4);
   bar=contact(track,1.35,.075,.6,.7,.28);
   for(let i=0;i<3;i++){
     const a=land['avatar'+i],b=a.clone();
     b.geometry=a.geometry.clone();const g=branch(plaza);g.add(a);contact(g,0,.012,0,.245,.18);locals.push(g);
     const j=branch(meet);j.add(b);contact(j,0,.012,0,.245,.18);guests.push(j);
   }
   // Stage four is a single flat SVG painted by the same illustration
   // compositor as the editor. It stays level during the camera move.
   let group=copies(meet,/^(land|bush|herbs|flowers|daisies|oak0|fir0|fir2|fir3|fir4|oak2|cloud1|cloud0)$/, [1.09,1,.97]);
   group.fir3.position.x+=1;group.fir2.position.x+=.46;group.oak2.position.x+=.15;
   group.oak0.position.x+=.2;
   lowSun=copies(sunset,/^(land|bush|plants|herbs|path|flowers|daisies|oak0|oak1|oak2|oak3|fir0|fir1|fir4|fir5|cloud1|cloud0|cottage|windows)$/, [1.17,.92,.87]);
   lowSun.cottage.position.x=-.2;lowSun.windows.position.x=-.2;
   lowSun.windows.material=new T.MeshBasicMaterial({color:0xffe7a3,side:T.DoubleSide});
   lowSun.cloud1.position.y=.12;lowSun.oak1.scale.y=.85;
   k=getKeeper(T);k.g.position.set(0,.02,1.04);k.g.scale.multiplyScalar(.96);sunset.add(k.g);light(k.g);
   pose(sunset,images.bab_cheer,-1.52,.04,.65,1.57);
   pose(sunset,images.ttam_water,1.60,.04,.83,1.60);
   let string=pose(sunset,images[261],.1,2.5,0,.78);
   string.position.z=-1.25;
   stages.forEach((s,i)=>s.children.forEach(a=>{if(/^(fir|oak)/.test(a.name))trees.push([a,i])}));
   got=true
 }

 const lift=[1.22,.06,1.08,.16,1.01,1.15,1.24];
 const tripData={scene,camera,stages,finish,bead,locals,actors};
 function update(p,time,opening=3,px=0,py=0,frame=1,ox=0,oy=0,ratio=1){
   // All models are hydrated before starting the GPU renderer.
   const rail=forestRail(p,time,opening,ratio);
   const {i,u,bend,first,zoom,close,distance,bank,sets,drop}=rail;
   const pitch=rail.elevation+py*.026, angle=rail.turn+px*.088;
   const front=v(sin(angle)*cos(pitch),sin(pitch),cos(angle)*cos(pitch)),right=v(cos(angle),0,-sin(angle)).applyAxisAngle(front,bank),up=front.clone().cross(right);
   const center=v((i+u)*8.15,1.34,.6*sin(p*PI)+close*.88);
   camera.position.copy(center).addScaledVector(front,distance);camera.up.copy(up);camera.lookAt(center);
   camera.fov=Math.atan(4.225/(distance*frame*zoom))*360/PI;
   camera.aspect=ratio;camera.updateProjectionMatrix();
   camera.projectionMatrix.elements[8]-=ox;camera.projectionMatrix.elements[9]-=oy;
   camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();camera.updateMatrixWorld();
   stages.forEach(g=>g.visible=false);
   for(const {j,x,y,scale,depth,visible} of sets){
     const g=stages[j];g.visible=visible;
     if(!visible)continue;
     const perspective=1+depth/distance;
     g.position.copy(center).addScaledVector(up,-8.45*y*perspective/zoom).addScaledVector(right,8.45*x*perspective/zoom).addScaledVector(front,-depth);
     const bias=lerp(lift[j],j===1?0:.24,bend);
     g.position.y-=bias;
     g.position.addScaledVector(up, -.68*bias*(1-cos(pitch))+.10*sin(PI*2*p)+.16*close);
     g.scale.setScalar(scale/zoom*perspective)
   }
   actors.forEach(a=>a.quaternion.copy(camera.quaternion));
   for(const [idx,o] of [bab,ttam].entries()){
     const t=sat((opening-.36-.12*idx)/.99),a=sm(t);
     o.position.set((idx?.88:-.97)+(1-a)*(idx?.74:-.74),(idx?.099:.005)+.235*Math.abs(sin(t*PI*2))*(1-a*.7)+first*.019*sin(time*2.05+idx*1.3),(idx?1.17:1)-(1-a)*1.24);
     o.rotateZ(.032*(1-a)*sin(t*4*PI)+.008*sin(time*1.83+idx));o.scale.setScalar(.58+.42*a);o.material.opacity=sm(t*4);
   }
   Object.entries(woods).forEach(([n,o],j)=>{
     if(/^(oak|fir)/.test(n)){const a=sm((opening-.04*(j%5)-.17)/.93);o.scale.y=.46+.54*a+.06*sin(a*PI)}
     if(n.startsWith('cloud')){o.position.x=.085*sin(time*.39+j*2);o.position.y=.03*sin(time*.57+j*1.65)}
   });
   trees.forEach(([o,j],n)=>{if(stages[j].visible)o.rotation.z=.005*sin(time*1.39+n*3.35)+.004*sin(time*.82+n)});
   if(got){
     meal.rotateZ(-.098+.034*sin(time*2.3));meal.position.x=-1.91+.14*sin(PI*2*p);meal.position.y=.19+.07*sin(time*2.7);
     const path=runFraction(p),a=sin(34*p),step=road.curve.getPointAt(.22+.51*path);
     road.m.visible=false;
     runner.position.set(step.x,.11+.074*Math.abs(a),step.z);
     runner.rotateZ(.037*a);bar.position.x=runner.position.x;bar.position.z=runner.position.z;
     locals.forEach((g,j)=>{
       const x=[-1.02,.83,-.06][j]+.18*sin(p*5+j),z=[.14,-.02,1.06][j]+.20*sin(p*6+j*2.85);
       g.position.set(x,.012+(plaza.visible?j===1?villageStretch(g.children[0],18*p):avatarWalk(g.children[0],p*(j===2?36:21)+j*1.75,j===2?1.07:.73):0),z);g.rotation.y=.38*sin(p*5.3+j);g.rotation.z=.031*sin(time*5.2+j);
     });
     guests.forEach((a,j)=>{
       const t=sm((p-4.50-.089*j)/.31);
       if(meet.visible)avatarWalk(a.children[0],p*22+j*1.4,1-t);a.position.set([.26,2.57,1.33][j]+(1-t)*[.7,1.25,-.33][j],.023+(1-t)*.09*Math.abs(sin(p*19+j)),[-.67,.21,1.31][j]-(1-t)*1.18);
       a.rotation.y=[.35,-.49,-.15][j]+.075*sin(time+j);
       a.scale.setScalar([2,1.98,2.4][j]*(.79+.21*t));a.rotation.z=.016*sin(2*time+j*3.1)
     });
     k.arms[1].rotation.z=-1.55+.65*sin(p*24)*(.55+.45*sin(time*2.13));
     k.body.position.y=sin(time*2.2)*.02;k.tail.rotation.z=sin(time*1.7)*.12;k.tail.rotation.x=sin(time*1.3)*.08;k.head.rotation.z=sin(time*.9)*.06;
     k.g.rotation.y=.13+.115*sin(time*1.38)
   }

   // Preserve the same angular size for the travelling drop at every dolly distance.
   const depth=distance*.43,plane=8.45*depth/(distance*zoom);
   bead.position.copy(center).addScaledVector(front,distance-depth).addScaledVector(right,drop.x*plane).addScaledVector(up,-drop.y*plane);
   bead.quaternion.copy(camera.quaternion);bead.rotateZ(drop.tilt);
   bead.scale.setScalar(drop.k*plane/8.45);scene.updateMatrixWorld(true);
   return tripData
 }
 return Object.assign(tripData,{update});
}
