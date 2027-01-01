(function(){'use strict';if(typeof THREE==='undefined'||!THREE.Scene)return;
function parseHour(){try{var e=document.getElementById('day-time');if(!e)return 10;var m=e.textContent.match(/(\d{1,2}):(\d{2})/);return m?parseInt(m[1],10)+parseInt(m[2],10)/60:10;}catch(_){return 10;}}
function isRaining(){try{var e=document.getElementById('weather-pill');return!!(e&&/rain|storm|shower/i.test(e.textContent));}catch(_){return false;}}
function makeGinghamTexture(){var c=document.createElement('canvas');c.width=c.height=256;var x=c.getContext('2d');x.fillStyle='#f8f2e4';x.fillRect(0,0,256,256);x.fillStyle='rgba(186,62,54,0.52)';for(var i=0;i<256;i+=64)x.fillRect(i,0,32,256);x.fillStyle='rgba(186,62,54,0.48)';for(var j=0;j<256;j+=64)x.fillRect(0,j,256,32);x.strokeStyle='rgba(255,255,255,0.22)';x.lineWidth=1;for(var k=0;k<256;k+=8){x.beginPath();x.moveTo(k,0);x.lineTo(k,256);x.stroke();x.beginPath();x.moveTo(0,k);x.lineTo(256,k);x.stroke();}var t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(2,2);return t;}
function buildWeepingWillow(g){var w=new THREE.Group();w.name='VH_WeepingWillow_v25';w.position.set(28.2,0,12.6);
var bM=new THREE.MeshStandardMaterial({color:0x5c4738,roughness:0.94,metalness:0.02}),cM=new THREE.MeshStandardMaterial({color:0x557d44,roughness:0.85}),fM=new THREE.MeshStandardMaterial({color:0x6f9952,roughness:0.82,side:THREE.DoubleSide});
var rf=new THREE.Mesh(new THREE.CylinderGeometry(0.46,0.78,0.9,9),bM);rf.position.y=0.45;rf.castShadow=rf.receiveShadow=true;w.add(rf);
var tr=new THREE.Mesh(new THREE.CylinderGeometry(0.32,0.48,3.6,9),bM);tr.position.set(-0.22,2.35,-0.08);tr.rotation.z=0.14;tr.castShadow=tr.receiveShadow=true;w.add(tr);
var ba=[0.2,1.7,3.25,4.9];for(var b=0;b<ba.length;b++){var a=ba[b],bo=new THREE.Mesh(new THREE.CylinderGeometry(0.11,0.22,2.6,7),bM);bo.position.set(-0.45+Math.cos(a)*0.9,4.35,-0.15+Math.sin(a)*0.9);bo.rotation.z=-Math.cos(a)*0.72;bo.rotation.x=Math.sin(a)*0.72;bo.castShadow=true;w.add(bo);}
var co=[[0,5.1,0,2.25,0.82],[-1.1,4.75,0.75,1.65,0.72],[1.05,4.7,-0.65,1.6,0.72],[-0.55,4.85,-1.05,1.45,0.7],[0.6,4.8,1.0,1.45,0.7]];
for(var c=0;c<co.length;c++){var o=co[c],pf=new THREE.Mesh(new THREE.DodecahedronGeometry(o[3],1),cM);pf.scale.set(1,o[4],1);pf.position.set(o[0]-0.35,o[1],o[2]-0.1);pf.castShadow=pf.receiveShadow=true;w.add(pf);}
var fr=[],fg=new THREE.PlaneGeometry(0.38,3.0,1,3);fg.translate(0,-1.5,0);
for(var i=0;i<24;i++){var an=(i/24)*Math.PI*2,rd=1.65+(i%3)*0.42,ls=0.82+((i*37)%10)*0.045,m=new THREE.Mesh(fg,fM);m.position.set(-0.35+Math.cos(an)*rd,4.65-(i%3)*0.22,-0.1+Math.sin(an)*rd);m.scale.set(0.85+(i%2)*0.35,ls,1);m.rotation.y=-an+Math.PI*0.5;w.add(m);fr.push({mesh:m,phase:i*0.53});}
g.add(w);return fr;}
function buildPicnicBlanket(g){var p=new THREE.Group();p.name='VH_PicnicBlanket_v25';p.position.set(25.4,0,11.4);p.rotation.y=-0.32;
var bl=new THREE.Mesh(new THREE.PlaneGeometry(2.6,2.2),new THREE.MeshStandardMaterial({map:makeGinghamTexture(),roughness:0.96,side:THREE.DoubleSide}));bl.rotation.x=-Math.PI/2;bl.position.y=0.032;bl.receiveShadow=true;p.add(bl);
var cc=[0xd99b52,0x5c8374],cp=[[-0.82,0.09,-0.58,0.25],[0.78,0.09,-0.62,-0.3]];
for(var i=0;i<2;i++){var cu=new THREE.Mesh(new THREE.BoxGeometry(0.54,0.12,0.44),new THREE.MeshStandardMaterial({color:cc[i],roughness:0.92}));cu.position.set(cp[i][0],cp[i][1],cp[i][2]);cu.rotation.y=cp[i][3];cu.castShadow=cu.receiveShadow=true;p.add(cu);}
var wM=new THREE.MeshStandardMaterial({color:0xb0824a,roughness:0.88}),bk=new THREE.Mesh(new THREE.BoxGeometry(0.58,0.3,0.38),wM);bk.position.set(-0.18,0.18,0.02);bk.castShadow=bk.receiveShadow=true;p.add(bk);
var ld=new THREE.Mesh(new THREE.BoxGeometry(0.61,0.06,0.41),new THREE.MeshStandardMaterial({color:0x996d3a,roughness:0.86}));ld.position.set(-0.18,0.35,0.02);ld.castShadow=true;p.add(ld);
var hd=new THREE.Mesh(new THREE.TorusGeometry(0.14,0.022,6,12,Math.PI),wM);hd.position.set(-0.18,0.38,0.02);hd.castShadow=true;p.add(hd);
var ceM=new THREE.MeshStandardMaterial({color:0xf4eee0,roughness:0.32,metalness:0.04}),tp=new THREE.Mesh(new THREE.SphereGeometry(0.11,10,8),ceM);tp.scale.set(1,0.82,1);tp.position.set(0.42,0.12,0.18);tp.castShadow=true;p.add(tp);
var sp=new THREE.Mesh(new THREE.CylinderGeometry(0.015,0.026,0.11,6),ceM);sp.position.set(0.51,0.14,0.18);sp.rotation.z=-0.85;p.add(sp);
for(var k=0;k<2;k++){var cpM=new THREE.Mesh(new THREE.CylinderGeometry(0.042,0.032,0.068,8),ceM);cpM.position.set(0.24+k*0.24,0.066,0.44-k*0.08);cpM.castShadow=true;p.add(cpM);}
var pl=new THREE.Mesh(new THREE.CylinderGeometry(0.18,0.16,0.025,12),new THREE.MeshStandardMaterial({color:0xcaa472,roughness:0.78}));pl.position.set(0.18,0.046,-0.34);pl.receiveShadow=true;p.add(pl);
var aM=new THREE.MeshStandardMaterial({color:0xc83737,roughness:0.42}),ap=[[-0.06,0.09,-0.02],[0.07,0.09,-0.04],[0.01,0.09,0.07]];
for(var a=0;a<3;a++){var am=new THREE.Mesh(new THREE.SphereGeometry(0.048,8,7),aM);am.position.set(0.18+ap[a][0],ap[a][1],-0.34+ap[a][2]);am.castShadow=true;p.add(am);}
g.add(p);return p;}
function buildGingerCat(g){var ct=new THREE.Group();ct.name='VH_GingerCat_v25';ct.position.set(-1.2,0,3.6);
var fM=new THREE.MeshStandardMaterial({color:0xd9843b,roughness:0.85}),blM=new THREE.MeshStandardMaterial({color:0xf7dfc2,roughness:0.9}),dkM=new THREE.MeshStandardMaterial({color:0x221b18,roughness:0.4}),pkM=new THREE.MeshStandardMaterial({color:0xe38b8b,roughness:0.55});
var bd=new THREE.Mesh(new THREE.BoxGeometry(0.28,0.24,0.46),fM);bd.position.set(0,0.28,0);bd.castShadow=true;ct.add(bd);
var ch=new THREE.Mesh(new THREE.BoxGeometry(0.22,0.16,0.08),blM);ch.position.set(0,0.26,0.21);ct.add(ch);
var hg=new THREE.Group();hg.position.set(0,0.42,0.28);var h=new THREE.Mesh(new THREE.BoxGeometry(0.24,0.22,0.22),fM);h.castShadow=true;hg.add(h);
var eG=new THREE.ConeGeometry(0.055,0.1,4),eL=new THREE.Mesh(eG,fM),eR=new THREE.Mesh(eG,fM);eL.position.set(-0.075,0.145,0.01);eL.rotation.z=0.16;eR.position.set(0.075,0.145,0.01);eR.rotation.z=-0.16;hg.add(eL);hg.add(eR);
var eyeL=new THREE.Mesh(new THREE.SphereGeometry(0.024,6,6),dkM),eyeR=new THREE.Mesh(new THREE.SphereGeometry(0.024,6,6),dkM);eyeL.position.set(-0.058,0.025,0.105);eyeR.position.set(0.058,0.025,0.105);hg.add(eyeL);hg.add(eyeR);
var ns=new THREE.Mesh(new THREE.SphereGeometry(0.018,6,5),pkM);ns.position.set(0,-0.02,0.112);hg.add(ns);ct.add(hg);
var legs=[],lG=new THREE.CylinderGeometry(0.036,0.03,0.2,6),lc=[[-0.085,0.14],[0.085,0.14],[-0.085,-0.14],[0.085,-0.14]];
for(var i=0;i<4;i++){var lp=new THREE.Group();lp.position.set(lc[i][0],0.2,lc[i][1]);var lg=new THREE.Mesh(lG,fM);lg.position.y=-0.1;lg.castShadow=true;lp.add(lg);var pw=new THREE.Mesh(new THREE.SphereGeometry(0.036,6,5),blM);pw.scale.set(1,0.65,1.25);pw.position.set(0,-0.185,0.015);lp.add(pw);ct.add(lp);legs.push(lp);}
var tp=new THREE.Group();tp.position.set(0,0.34,-0.22);var t1=new THREE.Mesh(new THREE.CylinderGeometry(0.028,0.032,0.26,6),fM);t1.position.set(0,0.08,-0.09);t1.rotation.x=-0.82;tp.add(t1);var t2=new THREE.Mesh(new THREE.CylinderGeometry(0.022,0.028,0.2,6),blM);t2.position.set(0,0.22,-0.18);t2.rotation.x=-0.25;tp.add(t2);ct.add(tp);
g.add(ct);return{root:ct,head:hg,eyeL:eyeL,eyeR:eyeR,legs:legs,tail:tp};}
function buildRoseArbor(g){var ar=new THREE.Group();ar.name='VH_RoseArbor_v25';ar.position.set(8.2,0,0);
var cdM=new THREE.MeshStandardMaterial({color:0x8a5d3b,roughness:0.86}),vnM=new THREE.MeshStandardMaterial({color:0x3f6e34,roughness:0.88}),bc=[0xf29db2,0xf9e5d8,0xe86f8c];
var ps=[[-0.45,-1.65],[0.45,-1.65],[-0.45,1.65],[0.45,1.65]];for(var p=0;p<ps.length;p++){var pm=new THREE.Mesh(new THREE.BoxGeometry(0.14,2.75,0.14),cdM);pm.position.set(ps[p][0],1.375,ps[p][1]);pm.castShadow=pm.receiveShadow=true;ar.add(pm);}
var zs=[-1.65,1.65];for(var s=0;s<zs.length;s++)for(var y=0.7;y<=2.3;y+=0.52){var sl=new THREE.Mesh(new THREE.BoxGeometry(0.96,0.055,0.06),cdM);sl.position.set(0,y,zs[s]);ar.add(sl);}
for(var r=-2;r<=2;r++){var bm=new THREE.Mesh(new THREE.BoxGeometry(0.1,0.12,3.68),cdM);bm.position.set(r*0.25,2.78,0);bm.castShadow=true;ar.add(bm);}
var ac=new THREE.Mesh(new THREE.BoxGeometry(1.32,0.09,0.14),cdM);ac.position.set(0,2.86,-1.65);ar.add(ac);var ac2=ac.clone();ac2.position.z=1.65;ar.add(ac2);
var vs=[[-0.45,1.8,-1.65,0.34],[0.45,2.1,-1.65,0.36],[-0.3,2.78,-1.1,0.42],[0.25,2.82,0,0.46],[-0.22,2.8,1.05,0.42],[0.42,1.9,1.65,0.35],[-0.42,2.25,1.65,0.32]];
for(var v=0;v<vs.length;v++){var o=vs[v],cl=new THREE.Mesh(new THREE.DodecahedronGeometry(o[3],0),vnM);cl.position.set(o[0],o[1],o[2]);cl.scale.set(1.1,0.8,1.2);ar.add(cl);}
var bl=[];for(var b=0;b<16;b++){var rM=new THREE.Mesh(new THREE.DodecahedronGeometry(0.085,0),new THREE.MeshStandardMaterial({color:bc[b%3],roughness:0.65}));if(b<10)rM.position.set((b%2===0?-0.42:0.42)+Math.sin(b*2.1)*0.14,2.92+(b%3)*0.06,-1.45+(b/9)*2.9);else rM.position.set(b%3===0?-0.46:0.46,1.45+(b-10)*0.2,b%2===0?-1.68:1.68);ar.add(rM);bl.push(rM);}
g.add(ar);return bl;}
function install(){var origAdd=THREE.Scene.prototype.add,hooked=false;THREE.Scene.prototype.add=function(){var res=origAdd.apply(this,arguments);if(!hooked){hooked=true;var self=this;setTimeout(function(){try{if(self.getObjectByName&&self.getObjectByName('VH_MeadowPicnic_v25'))return;var root=new THREE.Group();root.name='VH_MeadowPicnic_v25';var fronds=buildWeepingWillow(root);buildPicnicBlanket(root);var cat=buildGingerCat(root);var blooms=buildRoseArbor(root);origAdd.call(self,root);
var st=performance.now(),wp=[{x:-1.2,z:3.6},{x:1.1,z:3.8},{x:1.4,z:2.3},{x:-1.5,z:2.4}];
function tick(now){requestAnimationFrame(tick);var t=(now-st)*0.001,rain=isRaining(),wa=rain?0.14:0.075;
for(var i=0;i<fronds.length;i++){var wf=fronds[i];wf.mesh.rotation.z=Math.sin(t*(rain?2.1:1.15)+wf.phase)*wa;wf.mesh.rotation.x=Math.cos(t*0.85+wf.phase*1.3)*(wa*0.45);}
for(var b=0;b<blooms.length;b++)blooms[b].rotation.z=Math.sin(t*1.4+b*0.7)*0.08;
var cy=t%28,si=Math.floor(cy/7),sT=(cy%7)/7,wk=sT<0.62&&!rain,a=wp[si],c=wp[(si+1)%4],ea=wk?Math.min(1,sT/0.62):1;
cat.root.position.x=a.x+(c.x-a.x)*ea;cat.root.position.z=a.z+(c.z-a.z)*ea;cat.root.rotation.y=Math.atan2(c.x-a.x,c.z-a.z);
if(wk){var sr=Math.sin(t*7.2)*0.42;cat.legs[0].rotation.x=cat.legs[3].rotation.x=sr;cat.legs[1].rotation.x=cat.legs[2].rotation.x=-sr;cat.root.position.y=Math.abs(Math.sin(t*7.2))*0.025;}else{for(var l=0;l<4;l++)cat.legs[l].rotation.x*=0.86;cat.root.position.y=0;}
cat.tail.rotation.z=Math.sin(t*2.3)*0.34;cat.tail.rotation.x=Math.cos(t*1.2)*0.1;cat.head.position.y=0.42+Math.sin(t*2.8)*0.008;cat.head.rotation.y=Math.sin(t*0.9)*0.18;
var bp=t%4.5,ey=bp>4.32?0.12:1;cat.eyeL.scale.y=cat.eyeR.scale.y=ey;var hr=parseHour();if(hr>=22||hr<5.5)cat.tail.rotation.z*=0.35;}
requestAnimationFrame(tick);}catch(err){if(window.console&&console.warn)console.warn('VH v25 init skipped:',err);}},280);}return res;};}
install();})();
