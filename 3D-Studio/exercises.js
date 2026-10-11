// Übungsdefinitionen für das 3D-Studio.
// anim: GLB in models/, dessen Animation (Higgsfield/Meshy) auf die Figur übertragen wird.
// pose(t): eigene Pose, t läuft pro Wiederholung von 0 bis 1. Koordinaten in Metern:
//   +Y oben, +Z Bildrichtung rechts, Kamera von -X (yaw -90), Boden bei y = 0.
// rot: Drehung der ganzen Figur in Grad [x,y,z]; [90,0,0] = Bauchlage Kopf rechts, [-90,0,0] = Rückenlage Kopf links.
// ik: Hand-/Fussziele mit Beugerichtung (pole). aims/after: Knochenrichtungen [Knochen, Kindknochen, Richtung].
// yaw: Kamerawinkel um die Hochachse (0 = von vorne, -90 = von rechts, Figur schaut nach rechts).

const R=Math.PI/180;
const mix=(a,b,k)=>Array.isArray(a)?a.map((x,i)=>x+(b[i]-x)*k):a+(b-a)*k;
const ease=x=>x*x*(3-2*x);
const wave=t=>.5-.5*Math.cos(2*Math.PI*t);
// Hin und zurück mit kurzer Haltephase oben/unten
const hold=(t,a=.42,b=.58)=>t<a?ease(t/a):t<b?1:ease(1-(t-b)/(1-b));
const add=(p,v)=>p.map((x,i)=>x+v[i]);
const norm=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)};
const spine=d=>[['Hips','Spine02',d],['Spine02','Spine01',d],['Spine01','Spine',d],['Spine','neck',d]];

// Stehende Armübungen, Blick leicht schräg von vorne
const armsSide=(a,z=0)=>({ik:[
 {limb:'LeftArm',target:J=>add(J('LeftArm'),[.5*Math.sin(a*R),-.5*Math.cos(a*R),z]),pole:[0,-.2,-1]},
 {limb:'RightArm',target:J=>add(J('RightArm'),[-.5*Math.sin(a*R),-.5*Math.cos(a*R),z]),pole:[0,-.2,-1]}]});

// Liegend: Arme neben dem Körper auf dem Boden
const armsFloor=(dirZ)=>[
 {limb:'LeftArm',target:J=>add(J('LeftArm'),[.07,.04-J('LeftArm')[1],.5*dirZ]),pole:[0,1,0]},
 {limb:'RightArm',target:J=>add(J('RightArm'),[-.07,.04-J('RightArm')[1],.5*dirZ]),pole:[0,1,0]}];

export const EXERCISES={
 // ---- Animationen aus dem Higgsfield-Katalog ----
 pushup:{still:0.3,anim:'push_up',yaw:-90,pitch:8,lockRoot:true},
 squat:{still:0.45,anim:'air_squat',yaw:-60,pitch:6,lockRoot:true},
 jump:{still:0.2,anim:'jumping_jacks',yaw:-20,pitch:4,lockRoot:true},
 march:{still:0.1,anim:'walk_inplace',yaw:-60,pitch:6,lockRoot:true},
 // Pause: Sitzhaltung aus dem Higgsfield-Clip, Trinken selbst animiert (Flaschenöffnung genau am Mund)
 coffee:{still:0.1,anim:'sit_and_drink',hold:0,dur:7,fps:8,yaw:-60,pitch:6,lockRoot:true,props:'ball',overlay:(t,J)=>{
  const sip=ease(hold(t<.35?0:(t-.35)/.6,.32,.62)),hf=J('headfront'),hd=J('Head'),mouth=add(hf,[0,-.075,.015]);
  const rest=add(J('RightHand'),[.0,.07,.03]),cap=mouth,bottom=add(cap,[0,.1,.13]),mid=mix(cap,bottom,.5);
  const pos=mix(rest,mid,sip),axis=norm(mix([0,1,0],norm(cap.map((x,i)=>x-bottom[i])),sip));
  return {aims:[['neck','Head',norm(mix([0,1,.06],[0,.93,-.33],sip))]],
   ik:[{limb:'RightArm',target:add(mix(rest,mix(cap,bottom,.72),sip),[-.02,-.015,0]),pole:[-1,-1,-.2]}],
   after:[['RightHand',null,norm(mix([0,-.3,1],[1,.15,-.1],sip))]],prop:{pos,axis}}}},

 // ---- Eigene Posen auf demselben Skelett ----
 // Liegestütz auf Knien: Knie am Boden, Füsse angehoben, Hände fest unter den Schultern
 kneepushup:{still:0,dur:2.6,yaw:-90,pitch:8,pose:t=>{const k=hold(t,.45,.55),b=mix(36,11,k),K=[0,.07,-.42],v=[0,Math.sin(b*R),Math.cos(b*R)];
  return {rot:[90-b,0,0],hips:add(K,v.map(x=>x*.37)),
   ik:[{limb:'LeftArm',target:[.21,.06,.19],pole:[1,0,-1]},{limb:'RightArm',target:[-.21,.06,.19],pole:[-1,0,-1]},
    {limb:'LeftLeg',target:[.07,.36,-.72],pole:[0,-1,0]},{limb:'RightLeg',target:[-.07,.34,-.68],pole:[0,-1,0]}],
   after:[['LeftFoot','LeftToeBase',[0,.55,-.85]],['RightFoot','RightToeBase',[0,.55,-.85]],['LeftHand',null,[.15,-.35,1]],['RightHand',null,[-.15,-.35,1]]]}}},
 // Unterarmstütz: Ellbogen unter den Schultern, Körper gerade, ruhige Atmung
 plank:{still:0,dur:3.6,yaw:-90,pitch:8,pose:t=>{const b=9.5+Math.sin(2*Math.PI*t)*.7;
  return {rot:[90-b,0,0],hips:[0,.27,0],
   ik:[{limb:'LeftArm',target:J=>[.12,.035,J('LeftArm')[2]+.24],pole:[0,-1,-.6]},{limb:'RightArm',target:J=>[-.12,.035,J('RightArm')[2]+.24],pole:[0,-1,-.6]},
    {limb:'LeftLeg',target:[.09,.11,-.78],pole:[0,-1,0]},{limb:'RightLeg',target:[-.09,.11,-.78],pole:[0,-1,0]}],
   after:[['LeftFoot','LeftToeBase',[0,-.85,.5]],['RightFoot','RightToeBase',[0,-.85,.5]],['LeftHand',null,[0,-.12,1]],['RightHand',null,[0,-.12,1]]]}}},
 // Bergsteiger: hoher Stütz, Knie abwechselnd Richtung Brust
 climber:{still:0,dur:1.3,yaw:-90,pitch:8,pose:t=>{const kL=ease(wave(t)),kR=1-kL,b=19;
  return {rot:[90-b,0,0],hips:[0,.44,0],
   ik:[{limb:'LeftArm',target:J=>[.16,.06,J('LeftArm')[2]],pole:[0,0,-1]},{limb:'RightArm',target:J=>[-.16,.06,J('RightArm')[2]],pole:[0,0,-1]},
    {limb:'LeftLeg',target:mix([.09,.11,-.75],[.09,.3,-.08],kL),pole:[0,-.25,1]},{limb:'RightLeg',target:mix([-.09,.11,-.75],[-.09,.3,-.08],kR),pole:[0,-.25,1]}],
   after:[['LeftFoot','LeftToeBase',norm(mix([0,-.85,.5],[0,-.9,.3],kL))],['RightFoot','RightToeBase',norm(mix([0,-.85,.5],[0,-.9,.3],kR))],['LeftHand',null,[.15,-.35,1]],['RightHand',null,[-.15,-.35,1]]]}}},
 // Beckenheben: Rückenlage, Füsse aufgestellt, Becken hebt und senkt sich
 bridge:{still:0.5,dur:2.8,yaw:-90,pitch:10,pose:t=>{const k=hold(t,.42,.6),hy=mix(.11,.31,k),S=[0,.1,-.46],th=Math.asin((hy-S[1])/.46),hz=S[2]+.46*Math.cos(th);
  const d=norm([0,S[1]-hy,S[2]-hz]);
  return {rot:[-90,0,0],hips:[0,hy,hz],aims:[...spine(d),['neck','Head',[0,.25,-1]]],
   ik:[...armsFloor(1),{limb:'LeftLeg',target:[.11,.08,.3],pole:[0,1,.4]},{limb:'RightLeg',target:[-.11,.08,.3],pole:[0,1,.4]}],
   after:[['LeftFoot','LeftToeBase',[0,-.2,1]],['RightFoot','RightToeBase',[0,-.2,1]]]}}},
 // Beinheben: Rückenlage, gestreckte Beine heben und senken
 legraise:{still:0.5,dur:3.2,yaw:-90,pitch:12,pose:t=>{const a=mix(8,72,hold(t,.45,.55)),d=[0,Math.sin(a*R),Math.cos(a*R)],toe=[0,Math.cos(a*R),-Math.sin(a*R)];
  return {rot:[-90,0,0],hips:[0,.11,0],aims:[...spine([0,0,-1]),['neck','Head',[0,.2,-1]],
   ['LeftUpLeg','LeftLeg',d],['LeftLeg','LeftFoot',d],['RightUpLeg','RightLeg',d],['RightLeg','RightFoot',d],
   ['LeftFoot','LeftToeBase',toe],['RightFoot','RightToeBase',toe]],ik:armsFloor(1)}}},
 // Armkreisen: Arme seitlich gestreckt, Hände beschreiben kleine Kreise
 arms:{still:0,dur:1.6,yaw:-25,pitch:4,pose:t=>{const a=2*Math.PI*t,c=[.09*Math.sin(a),.09*Math.cos(a)];
  return {ik:[{limb:'LeftArm',target:J=>add(J('LeftArm'),[.49,c[0],c[1]]),pole:[0,-.3,-1]},{limb:'RightArm',target:J=>add(J('RightArm'),[-.49,c[0],c[1]]),pole:[0,-.3,-1]}]}}},
 // Seitliches Armheben bis Schulterhöhe
 raise:{still:0.5,dur:2.8,yaw:-25,pitch:4,pose:t=>armsSide(mix(12,86,hold(t,.45,.6)),.04)},
 // Schultern mobilisieren: Arme seitlich weit nach oben und zurück
 stretch:{still:0.5,dur:3.6,yaw:-25,pitch:4,pose:t=>armsSide(mix(12,160,hold(t,.45,.55)),.02)},

 // Stehen: entspannte Arme, ruhige Atmung (der Higgsfield-Idle-Clip bleibt für Reels verfügbar)
 stand:{still:0,dur:4,yaw:-20,pitch:4,pose:t=>{const b=Math.sin(2*Math.PI*t);
  return {hips:[0,1.005+b*.004,0],ik:[{limb:'LeftArm',target:J=>add(J('LeftArm'),[.07+b*.004,-.51,.03]),pole:[0,0,-1]},{limb:'RightArm',target:J=>add(J('RightArm'),[-.07-b*.004,-.51,.03]),pole:[0,0,-1]}],
   after:[['LeftHand',null,[.05,-1,.08]],['RightHand',null,[-.05,-1,.08]]]}}},
 idleclip:{anim:'idle',yaw:-20,pitch:4,lockRoot:true},
 restpose:{dur:1,yaw:0,pose:()=>({})},
};
