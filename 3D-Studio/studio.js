// 3D-Studio: rendert die Higgsfield-Figur im Toon-Stil als Einzelbilder für App und Reels.
// Aufruf: index.html?ex=<Übung>&mode=preview|render&size=720
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {OutlineEffect} from 'three/addons/effects/OutlineEffect.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import {EXERCISES} from './exercises.js';

const P=new URLSearchParams(location.search);
const SIZE=+P.get('size')||720, MODE=P.get('mode')||'preview', EX=P.get('ex')||'pushup', FPS=+P.get('fps')||0;
const info=document.getElementById('info');

const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});
renderer.setPixelRatio(1);renderer.setSize(SIZE,SIZE);renderer.setClearColor(0x000000,0);
renderer.outputColorSpace=THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);
const effect=new OutlineEffect(renderer,{defaultThickness:.0035,defaultColor:[.1,.12,.18],defaultAlpha:.9});

const scene=new THREE.Scene();
scene.add(new THREE.HemisphereLight(0xffffff,0x9aa6c4,1.9));
const key=new THREE.DirectionalLight(0xffffff,2.1);key.position.set(-1.6,5,1.2);key.castShadow=true;
key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-2,right:2,top:2,bottom:-2,near:.1,far:12});key.shadow.radius=6;key.shadow.bias=-.0005;scene.add(key,key.target);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.VSMShadowMap;
// Boden: nur der weiche Kontaktschatten wird sichtbar, der Hintergrund bleibt transparent
const floor=new THREE.Mesh(new THREE.PlaneGeometry(8,8),new THREE.ShadowMaterial({color:0x1b2a4a,opacity:.22}));
floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;floor.material.userData.outlineParameters={visible:false};scene.add(floor);
const cam=new THREE.OrthographicCamera(-1,1,1,-1,.01,100);

// Flacher Toon-Look: drei Helligkeitsstufen
const grad=new THREE.DataTexture(new Uint8Array([120,120,120,255,190,190,190,255,255,255,255,255]),3,1);
grad.minFilter=grad.magFilter=THREE.NearestFilter;grad.needsUpdate=true;

const loader=new GLTFLoader(),cache={};
const load=name=>cache[name]||(cache[name]=loader.loadAsync('models/'+name+'.glb'));

function toonify(root){root.traverse(o=>{if(o.isMesh){const m=o.material;o.material=new THREE.MeshToonMaterial({map:m.map,gradientMap:grad});o.frustumCulled=false;o.castShadow=true}})}

// Richtungsbasiertes Posieren: dreht einen Knochen so, dass er (zum Kindknochen) in die Zielrichtung zeigt.
// Richtungen sind in Figurkoordinaten: +X = linke Körperseite der Figur, +Y = oben, +Z = vorne.
const tmpA=new THREE.Vector3(),tmpB=new THREE.Vector3(),qA=new THREE.Quaternion(),qB=new THREE.Quaternion();
function aim(bone,child,dirWorld){bone.updateWorldMatrix(true,true);bone.getWorldPosition(tmpA);child.getWorldPosition(tmpB);
 const cur=tmpB.sub(tmpA).normalize();if(cur.lengthSq()<1e-8)return;
 const delta=qA.setFromUnitVectors(cur,dirWorld.clone().normalize());
 bone.getWorldQuaternion(qB);const parentQ=new THREE.Quaternion();bone.parent.getWorldQuaternion(parentQ);
 bone.quaternion.copy(parentQ.invert().multiply(delta.multiply(qB)));bone.updateWorldMatrix(false,true)}

// Zwei-Glieder-IK: Hüfte/Schulter (a) → Knie/Ellbogen (m) → Fuss/Hand (e). pole gibt die Beugerichtung vor.
function solveIK(a,m,e,T,pole){const A=a.getWorldPosition(new THREE.Vector3()),M=m.getWorldPosition(new THREE.Vector3()),E=e.getWorldPosition(new THREE.Vector3());
 const l1=A.distanceTo(M),l2=M.distanceTo(E),u=T.clone().sub(A);let d=u.length();u.normalize();d=Math.min(Math.max(d,Math.abs(l1-l2)+1e-3),l1+l2-1e-3);
 const p=pole.clone().addScaledVector(u,-pole.dot(u)).normalize(),ca=(l1*l1+d*d-l2*l2)/(2*l1*d),sa=Math.sqrt(Math.max(0,1-ca*ca));
 const K=A.clone().addScaledVector(u,l1*ca).addScaledVector(p,l1*sa);aim(a,m,K.sub(A));
 const K2=m.getWorldPosition(new THREE.Vector3());aim(m,e,A.addScaledVector(u,d).sub(K2))}
const CHAINS={LeftLeg:['LeftUpLeg','LeftLeg','LeftFoot'],RightLeg:['RightUpLeg','RightLeg','RightFoot'],LeftArm:['LeftArm','LeftForeArm','LeftHand'],RightArm:['RightArm','RightForeArm','RightHand']};
const V=a=>new THREE.Vector3(...a);

// Richtet eine lokale Knochenachse auf eine Weltrichtung aus (für Hände ohne Kindknochen)
function aimAxis(bone,axis,dir){bone.updateWorldMatrix(true,false);const q=bone.getWorldQuaternion(new THREE.Quaternion()),cur=axis.clone().applyQuaternion(q);
 const delta=new THREE.Quaternion().setFromUnitVectors(cur,dir.clone().normalize()),pq=bone.parent.getWorldQuaternion(new THREE.Quaternion());
 bone.quaternion.copy(pq.invert().multiply(delta.multiply(q)));bone.updateWorldMatrix(false,true)}

// Retargeting: überträgt nur die Abweichung von der Ruhepose des Quellmodells auf die Ruhepose der Figur.
// Sonst übernimmt die Figur Haltungsunterschiede des Quell-Rigs (z. B. nach hinten gekippter Kopf).
function retarget(src,rest){const clip=src.animations[0].clone(),srcRest={};src.scene.traverse(o=>{if(o.isBone)srcRest[o.name]=o.quaternion.clone()});
 const q=new THREE.Quaternion(),d=new THREE.Quaternion();
 for(const tr of clip.tracks){const [bone,prop]=tr.name.split('.');if(prop!=='quaternion'||!srcRest[bone]||!rest[bone])continue;
  const inv=srcRest[bone].clone().invert(),v=tr.values;
  for(let i=0;i<v.length;i+=4){q.fromArray(v,i);d.copy(inv).multiply(q);q.copy(rest[bone].q).multiply(d).toArray(v,i)}}
 return clip}

// Requisiten für die Pause: fester Gymnastikball und Tasse in der rechten Hand
function addProps(S){const {root,bones,apply}=S;apply(0);const hp=bones.Hips.getWorldPosition(new THREE.Vector3()),r=Math.max(.24,(hp.y-.1)/2);
 const ball=new THREE.Mesh(new THREE.SphereGeometry(r,48,32),new THREE.MeshToonMaterial({color:0x3f6cf6,gradientMap:grad}));ball.position.set(hp.x,r,hp.z-.04);ball.castShadow=true;scene.add(ball);
 // Trinkflasche: passt zur Bewegung des Clips (Hand wird weit angehoben)
 const mug=new THREE.Group(),bodyMat=new THREE.MeshToonMaterial({color:0x2255f5,gradientMap:grad}),capMat=new THREE.MeshToonMaterial({color:0xf4f6fb,gradientMap:grad});
 const body=new THREE.Mesh(new THREE.CylinderGeometry(.034,.034,.19,24),bodyMat);mug.add(body);
 const label=new THREE.Mesh(new THREE.CylinderGeometry(.0345,.0345,.05,24),capMat);label.position.y=-.02;mug.add(label);
 const cap=new THREE.Mesh(new THREE.CylinderGeometry(.018,.026,.04,20),capMat);cap.position.y=.115;mug.add(cap);
 scene.add(mug);S.bottle=mug;
 mug.traverse(o=>{if(o.isMesh)o.castShadow=true})}

async function setup(){
 const spec=EXERCISES[EX];if(!spec)throw new Error('Unbekannte Übung '+EX);
 // Immer das detaillierte Modell verwenden; Animationen anderer GLBs werden über die Knochennamen übertragen
 const gltf=await load('push_up');
 const root=SkeletonUtils.clone(gltf.scene);toonify(root);scene.add(root);
 const bones={};root.traverse(o=>{if(o.isBone)bones[o.name]=o});
 const rest={};for(const n in bones)rest[n]={q:bones[n].quaternion.clone(),p:bones[n].position.clone()};
 // Hände haben keinen Kindknochen: Fingerrichtung aus der Ruhepose (Unterarm → Hand) als lokale Achse merken
 root.updateMatrixWorld(true);const handAxis={};for(const h of ['Left','Right']){const hb=bones[h+'Hand'],d=hb.getWorldPosition(new THREE.Vector3()).sub(bones[h+'ForeArm'].getWorldPosition(new THREE.Vector3())).normalize();handAxis[h+'Hand']=d.applyQuaternion(hb.getWorldQuaternion(new THREE.Quaternion()).invert())}
 let apply,dur,S;
 if(spec.anim){const src=await load(spec.anim);const clip=retarget(src,rest);const mixer=new THREE.AnimationMixer(root);const act=mixer.clipAction(clip);act.play();dur=spec.pingpong?2*spec.span:(spec.dur||clip.duration);
  // Wurzelbewegung sperren, damit die Figur im Bild bleibt
  let held=null;
  apply=t=>{const u=spec.pingpong?1-Math.abs(1-2*t):t;
   // Gehaltene Clip-Pose zwischenspeichern: der Mixer schreibt unveränderte Werte nicht erneut, eigene Überlagerungen blieben sonst hängen
   if(spec.hold!=null){if(!held){mixer.setTime(spec.hold);held={};for(const n in bones)held[n]=[bones[n].quaternion.clone(),bones[n].position.clone()]}else for(const n in bones){bones[n].quaternion.copy(held[n][0]);bones[n].position.copy(held[n][1])}}
   else mixer.setTime((spec.offset||0)+u*(spec.pingpong?spec.span:dur));if(spec.lockRoot){bones.Hips.position.x=rest.Hips.p.x;bones.Hips.position.z=rest.Hips.p.z}root.updateMatrixWorld(true);
   if(spec.overlay){const J=n=>bones[n].getWorldPosition(new THREE.Vector3()).toArray(),o=spec.overlay(t,J);
    for(const [b,c,d] of o.aims||[])aim(bones[b],bones[c],V(d));
    for(const k of o.ik||[]){const [a,m,e]=CHAINS[k.limb];solveIK(bones[a],bones[m],bones[e],V(k.target),V(k.pole))}
    for(const [b,c,d] of o.after||[]){if(c)aim(bones[b],bones[c],V(d));else aimAxis(bones[b],handAxis[b],V(d))}
    if(o.prop&&S.bottle){S.bottle.position.set(...o.prop.pos);S.bottle.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),V(o.prop.axis).normalize())}
    root.updateMatrixWorld(true)}}}
 else{dur=spec.dur;
  // Eigene Posen in Weltkoordinaten (Meter): +Y oben, +Z Bildrichtung rechts, Kamera von -X, Boden bei y=0
  apply=t=>{for(const n in bones){bones[n].quaternion.copy(rest[n].q);bones[n].position.copy(rest[n].p)}
   const pose=spec.pose(t);root.position.set(0,0,0);root.rotation.set(...(pose.rot||[0,0,0]).map(d=>d*Math.PI/180));root.updateMatrixWorld(true);
   if(pose.hips){root.position.add(V(pose.hips).sub(bones.Hips.getWorldPosition(new THREE.Vector3())));root.updateMatrixWorld(true)}
   const J=n=>bones[n].getWorldPosition(new THREE.Vector3()).toArray();
   for(const [b,c,d] of pose.aims||[])aim(bones[b],bones[c],V(d));
   for(const k of pose.ik||[]){const [a,m,e]=CHAINS[k.limb];solveIK(bones[a],bones[m],bones[e],V(typeof k.target==='function'?k.target(J):k.target),V(k.pole))}
   for(const [b,c,d] of pose.after||[]){if(c)aim(bones[b],bones[c],V(d));else aimAxis(bones[b],handAxis[b],V(d))}
   root.updateMatrixWorld(true)}}
 if(spec.anim)root.rotation.y=(spec.facing||0)*Math.PI/180;
 S={spec,root,bones,apply,dur};return S;
}

// Kamera auf die Hülle aller Bewegungsphasen ausrichten, damit die Figur nicht springt
function frame(S){const {spec,root,apply}=S,box=new THREE.Box3(),b=new THREE.Box3();let mesh;root.traverse(o=>{if(o.isSkinnedMesh)mesh=o});
 const yaw=(spec.yaw||0)*Math.PI/180,pitch=(spec.pitch||0)*Math.PI/180,dir=new THREE.Vector3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));
 for(let i=0;i<24;i++){apply(i/24);mesh.computeBoundingBox();b.copy(mesh.boundingBox).applyMatrix4(mesh.matrixWorld);box.union(b)}
 const c=box.getCenter(new THREE.Vector3());cam.position.copy(c).addScaledVector(dir,10);cam.up.set(0,1,0);cam.lookAt(c);cam.updateMatrixWorld();
 const inv=cam.matrixWorldInverse,pts=[];for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z])pts.push(new THREE.Vector3(x,y,z).applyMatrix4(inv));
 const xs=pts.map(p=>p.x),ys=pts.map(p=>p.y),w=Math.max(...xs)-Math.min(...xs),h=Math.max(...ys)-Math.min(...ys),half=Math.max(w,h)/2*(spec.margin||1.1);
 const cx=(Math.max(...xs)+Math.min(...xs))/2,cy=(Math.max(...ys)+Math.min(...ys))/2;
 cam.left=cx-half;cam.right=cx+half;cam.top=cy+half;cam.bottom=cy-half;cam.updateProjectionMatrix();return box}

const S=await setup();if(S.spec.props==='ball')addProps(S);frame(S);window.S={...S,THREE,scene,cam,renderer};
if(MODE==='render'){const n=S.spec.frames||Math.max(8,Math.round(S.dur*Math.min(FPS||99,S.spec.fps||24))),cols=Math.ceil(Math.sqrt(n));
 // Alle Bilder synchron in einen Atlas zeichnen: läuft auch bei verborgenem Fenster ohne Drosselung
 const atlas=document.createElement('canvas');atlas.width=cols*SIZE;atlas.height=Math.ceil(n/cols)*SIZE;const ctx=atlas.getContext('2d');
 for(let i=0;i<n;i++){S.apply(i/n);effect.render(scene,cam);ctx.drawImage(renderer.domElement,(i%cols)*SIZE,Math.floor(i/cols)*SIZE)}
 const blob=await new Promise(r=>atlas.toBlob(r,'image/png'));
 await fetch(`save/atlas/${EX}-${n}-${cols}-${SIZE}.png`,{method:'POST',body:blob});
 // Metadaten für die App: Bildanzahl, Raster, Dauer eines Durchlaufs und Standbild-Phase
 await fetch(`save/atlas/${EX}.json`,{method:'POST',body:JSON.stringify({n,cols,size:SIZE,dur:+S.dur.toFixed(3),still:S.spec.still||0})});
 document.title='fertig:'+n;info.textContent=`${EX}: ${n} Bilder im Atlas gespeichert`}
else{const t0=performance.now();const loop=()=>{const t=((performance.now()-t0)/1000/S.dur)%1;S.apply(t);effect.render(scene,cam);info.textContent=`${EX} · t=${t.toFixed(2)} · Dauer ${S.dur.toFixed(2)} s`;window.T=t;if(!window.stop)requestAnimationFrame(loop)};loop()}
