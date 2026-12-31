// Run with Node 18+ in this directory. No browser or external libraries required.
// This tests handlers against synthetic DOM events, independently of GPU rendering.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const path=require('node:path');
const src=__dirname,html=fs.readFileSync(path.join(src,'index.html'),'utf8');
const read=f=>fs.readFileSync(path.join(src,f),'utf8');
const noop=()=>{};
class El{
  constructor(id){
    this.id=id;this.hidden=['classic','message','drawer'].includes(id);this.style={};this.dataset={};this.classList={toggle:noop};
    this.events={};this.width=390;this.height=844;this.clientWidth=390;this.clientHeight=722;this.innerHTML='';this.textContent='';
  }
  getContext(){return new Proxy({},{get:(_,k)=>k==='createLinearGradient'?()=>({addColorStop:noop}):noop})}
  addEventListener(k,f){(this.events[k]??=[]).push(f)}
  emit(k,event={}){for(const f of this.events[k]||[])f(event)}
  setAttribute(k,v){this[k]=v}
  setPointerCapture(){}
  prepend(){}
  querySelectorAll(){return []}
  querySelector(){return this.badge??=new El('badge')}
  getBoundingClientRect(){return this.id==='joystick'?{width:100,height:100,left:10,top:570}:{left:0,top:56,width:this.clientWidth,height:this.clientHeight}}
}
const el=Object.fromEntries([...html.matchAll(/ id="([^"]+)"/g)].map(m=>[m[1],new El(m[1])]));
const doc=new El('document'),win=new El('window');doc.getElementById=k=>{if(k==='reportText'||k==='cmd')return null;assert(el[k],k);return el[k]};
doc.body=new El('body');doc.createElement=k=>new El(k);let frames=0;
let rackFrame;
win.cancelAnimationFrame=()=>{rackFrame=null};
const renderCapture={};
const ctx=vm.createContext({renderCapture,renderRackFrame:()=>{const f=rackFrame;rackFrame=null;if(f)f()},winKey:code=>win.emit('keydown',{code}),localStorage:{getItem:()=>null,setItem:(key,v)=>JSON.parse(v)},document:doc,window:win,innerWidth:390,innerHeight:844,navigator:{maxTouchPoints:5},console,assert,matchMedia:q=>({matches:q.includes('coarse')}),requestAnimationFrame:f=>{if(f.name!=="tick"){rackFrame=f;return 1}},setTimeout:noop,clearTimeout:noop,stubEngine:(cam,state)=>{
  renderCapture.spin=state.spin;renderCapture.stalledFan=state.stalledFan;
  assert(cam.view.every(Number.isFinite)&&cam.proj.every(Number.isFinite)&&state.shift.every(Number.isFinite));
  assert.equal(state.shift.length,488);frames++;
}});
const text=process.argv[2]?fs.readFileSync(process.argv[2],'utf8'):html;
const scripts=[...text.matchAll(/<script(?: src="([^"]+)")?>([\s\S]*?)<\/script>/g)];
assert(scripts.length>=8);
for(const [,file,inline] of scripts){
  let s=file?read(file):inline;
  if(s.includes('function makeRenderer('))s+='\nmakeRenderer=()=>stubEngine;';
  vm.runInContext(s,ctx,{filename:file||'inline.js'});
}
vm.runInContext(`
const step=(n=1)=>{for(let k=0;k<n;k++)tick(lastTick+55)};
const event=(x,y,n=1)=>({pointerId:n,clientX:x,clientY:y,pointerType:'touch',button:0});
const fire=(k,...args)=>canvas.emit('pointer'+k,event(...args));
const tap=(x,y)=>{fire('down',x,y);fire('up',x,y)};
const click=(s)=>document.emit('click',{target:{closest:()=>({dataset:{action:s}})}});
assert.equal(scene,'hall');step();assert.equal(rackFaces.length,1600);
{
 const initial=active,open=()=>$('logicalView').emit('click'),back=()=>$('physicalView').emit('click');
 const choose=node=>$('netCanvas').emit('click',{target:{closest:()=>({dataset:{node}})}});
 const measure=()=>$('netProbe').emit('click');
 open();assert.equal(scene,'server');assert.equal(active,initial);
 assert(!$('logicalMap').hidden);assert.equal($('logicalView')['aria-pressed'],'true');
 assert($('netPath').textContent.includes(initial));assert($('netPath').textContent.includes('A07 → S1/18'));
 choose('peer');assert.equal(journal().serial,0,'opening topology must not record evidence');
 measure();assert.match($('netRead').textContent,/4 received/);assert.equal(journal().samples[0].key,'ping');
 back();assert.equal(scene,'hall');assert($('logicalMap').hidden);
 click('rack');click('rackDo:unplug');open();assert.match($('netPath').textContent,/Loose lead/);
 assert.equal($('netCarrier').textContent,'Link down');measure();assert.match($('netRead').textContent,/100% loss/);
 back();assert(patchLab.visible());click('rackDo:at-s16');click('rackDo:plug');open();
 assert($('netPath').textContent.includes('S1/16'));measure();assert.match($('netRead').textContent,/4 received/);
 back();click('rackDo:free');click('rack');click('hall');
 console.log('PASS logical network, hall and rack round trips, shared patch state and check history');
}
// Test the sightline for every unit from each service aisle.
for(const face of rackFaces){
 const [x,y,z]=face.p, side=Math.sign(x), rear=Math.abs(x)>1.8;
 const eye=[rear?3*side:0,y,z];
 assert.equal(shiftHit(camera(eye,face.p,1,70),0,0,rackFaces,false),face.id);
}
assert.equal(new Set(rackFaces.map(f=>f.id)).size,800);
console.log('PASS all 800 servers from the cold and hot aisles');
click('finder');assert.equal(page,'finder');assert.match(content.innerHTML,/visit:B20/);
click('visit:B20');step();assert.equal(aisleIndex(),19);assert.equal(yaw,Math.PI/2);
assert.match(pickHere(195,417),/^B20/);
aimAtServer(pickHere(195,417));
assert.equal($('faceOutline').points.split(' ').length,4);
assert(!/NaN|Infinity/.test($('faceOutline').points));
click('reset');step();assert.equal(aisleIndex(),0);click('server');
console.log('PASS hall entry, map navigation, rack picking and return to server');
assert(touchDevice);assert.equal(quality,'eco');step(50);assert.equal(cover,1);assert.equal(entry,1);
assert.equal(Object.keys(parts).length,57);assert.deepEqual(Object.keys(parts).filter(k=>!catalog[k]),[]);
assert(groupNames.length<=128);assert(ty+trow<=atlas.height);assert(hardware.length>15000);
for(let f of Object.values(meshes)){assert(f.indices.every(k=>k>=0&&k<f.vertices.length/8));assert(f.vertices.every(Number.isFinite))}
for(let data of [pack(hardware),pack(hardware,false,null,true),pack(room,true)])for(let a of Object.values(data))assert(a.every(Number.isFinite));
console.log('PASS geometry, UV atlas, indices and full / mobile buffers');
const project=p=>{let v=sub(p,viewCam.eye),q=dot(v,viewCam.f);
  return [canvas.clientWidth*(1+dot(v,viewCam.r)*viewCam.s/viewCam.aspect/q)/2,56+canvas.clientHeight*(1-dot(v,viewCam.u)*viewCam.s/q)/2]};
function checkfit(b){
 for(let i=0;i<8;i++){
  const p=add(b.p,b.s.map((s,k)=>(i>>k&1?.5:-.5)*s));
  const [x,y]=project(p);
  assert(x>0&&x<canvas.clientWidth&&y>56&&y<canvas.clientHeight+56,'Frame '+mode+' '+only+' '+[x,y,canvas.clientWidth,canvas.clientHeight]);
 }
}
checkfit(pose.all);
const origDist=distance;fire('down',110,303,7);fire('down',240,303,8);fire('move',280,303,8);step();
assert(distance<origDist);fire('up',280,303,8);fire('up',110,303,7);
assert.equal(selected,'');assert.equal(pointers.size,0);
let origAng=orbital;fire('down',70,254);fire('move',176,280);fire('up',176,280);step();assert.notEqual(orbital,origAng);
click('reset');step();tap(...project(bounds.sink0.p));step();assert.equal(selected,'sink0');assert.equal(page,'part');
click('solo');step();assert.equal(only,'sink0');let old=distance;
click('plus');step();assert(distance<old);
click('close');step();assert.equal(only,'sink0');tap(150,222);step();assert.equal(page,'part');
click('reset');step();assert.equal(only,'');
console.log('PASS phone tap-to-inspect, pinch, orbit, release, isolate, zoom and reset');
for(let [w,h] of [[320,518],[390,722],[393,356],[844,295],[532,295],[1180,720],[1480,902]]){
  canvas.clientWidth=w;canvas.clientHeight=h;
  click('reset');step();checkfit(pose.all);
  for(let k of Object.keys(pose)){click('preset:'+k);step(26);checkfit(pose[k])}
  for(let id in parts){
    click('select:'+id);step();assert.equal(selected,id);
    if(!only)click('solo');step();assert.equal(only,id);checkfit(soloBox[id]);
  }
}
console.log('PASS all camera presets and 57 isolated models at 7 phone / desktop sizes');
canvas.clientWidth=390;canvas.clientHeight=722;click('hall');step();
const before=hallEye.slice();$('joystick').emit('pointerdown',event(60,571,22));step(7);
assert(hallEye[2]<before[2]);let oldYaw=yaw;fire('down',240,270,24);fire('move',285,279,24);step(3);
assert(yaw!==oldYaw);fire('up',285,279,24);$('joystick').emit('pointercancel',event(60,571,22));assert.deepEqual(stick,[0,0]);
let selectedFace='';
for(let x=14;x<378&&!selectedFace;x+=15)for(let y=150;y<625&&!selectedFace;y+=27){selectedFace=pickHere(x,y);if(selectedFace)tap(x,y)}
step(54);assert(selectedFace);assert.equal(scene,'server');assert.equal(active,selectedFace);
click('hall');step();window.emit('keydown',{code:'KeyW'});const oldZ=hallEye[2];step(3);assert(oldZ>hallEye[2]);window.emit('blur');assert.deepEqual(keys,{});
let pt=[0,1.65,0];for(let j=0;j<20;j++)navStep(pt,0,0,1,.05,false);assert(pt[0]<.7);
console.log('PASS touch walking and look together, cancellation, rack picking, keyboard and collision');
click('diag');click('map');step();assert.equal(page,'map');click('reset');
assert.equal(cases.length,50);assert.equal(modules.length,15);
function openEnds(){
 for(let n=0;n<2;n++)if(!(unlocked[selected]&(1<<n)))click('latch:'+n);
 step(14);
}
function lockEnds(){step(23);click('latch:1');click('latch:0');step(14);click('checkSeat')}
function raiseCage(){
 click('lever');step(16);assert(bench.lever);
}
function lockCage(){
 click('lever');step(16);assert(!bench.lever);
}
function liftCooler(){
 click('station');
 for(const k of [4,3,2,1]){click('bolt:'+k);step(8)}
 step(8);click('remove');step(26);assert(removed.has(selected));
}
function refitCooler(){
 click('interface:clean');click('interface:fresh');click('reseat');step(26);
 for(const k of [1,2,3,4]){click('bolt:'+k);step(8)}
 step(9);assert(!removed.has(selected));assert(!bench.loose[+selected.slice(-1)]);
}
function resolveCase(s){
 click('locate');step(28);
 if(level==='Assessment'){
   assert.equal(incident.index,s.index);assert.equal(incident.kind,s.kind);s=incident;
 }else assert.equal(incident,s);
 assert.equal(active,s.server);assert(where());
 for(let k of s.required){click('diag');click('probe:'+k);assert(output&&evidence.has(k),s.kind+' '+k+' '+output)}
 click('tickets');for(let k of ['asset','window','esd'])click('confirm:'+k);
 if(s.physical){
    if(!parts[s.component].hot){click('power');click('powerToggle');click('feeds');assert(isolated)}
    const id=s.component,psu=id.startsWith('psu'),handle=handleIds.includes(id);
    click('select:'+id);step();
    if(psu||handle){click(psu?'lead':'handle');step(14)}
    if(id==='riser')raiseCage();
    if(id.startsWith('ram'))openEnds();
    click('remove');step(22);assert(removed.has(id));
    click('hall');click('server');step(33);assert(removed.has(id));
    click('select:'+id);
    if(handle)click(id.startsWith('fan')?'orient:rear':'orient:rails');
    if(id.startsWith('ram'))click('align:1');
    click(s.due==='seat'?'reseat':'replace');step(22);
    if(psu||handle){assert(!repaired);click(psu?'lead':'handle');step(17)}
    if(id==='riser'){assert(!repaired);click('feeds');assert(isolated);lockCage()}
    if(id.startsWith('ram'))lockEnds();
    assert(!removed.size);
    if(isolated){click('power');click('feeds');click('powerToggle')}
    if(s.kind==='media'){click('storage');assert(recoveryPending());click('rebuild');assert(!work.proof);click('rebuild');assert(!recoveryPending())}
 }else{click('response');click('choose:'+s.due)}
 assert(repaired,s.kind);assert(!work.proof);
 click('diag');click('probe:'+s.post);assert(work.proof,s.kind+' no verification '+output);
 click('tickets');click('reason:'+(firstCorrect.has(s.kind)?0:1));if(level==='Assessment')click('attach:'+journal().samples[0].seq);
 work.text='Evidence and final state checked for '+s.kind;click('finish');assert(!incident,s.kind);
 assert.equal(review.score,100,s.kind+JSON.stringify(review.penalties));assert(!powerOff);
 assert.equal(review.initial.length,s.required.length);assert(content.innerHTML.includes('Review diagnostic readings'));
 if(s.due==='dispatch')assert(content.innerHTML.includes('The underlying fault remains'));
}
for(let l of ['Learn','Practice','Assessment']){
 click('library');click('difficulty:'+l);
 for(let c of cases){click('scenario:'+c.index);resolveCase(c);click('library')}
 console.log('PASS 50 completed tickets with verification in '+l)
}
click('shift');let topics=new Set();for(let i=0;i<3;i++){topics.add(incident.topic);resolveCase(incident);if(i!==2)click('nextShift')}
assert.equal(topics.size,3);assert.equal(progress.shifts[0],100);click('library');
click('scenario:6');click('locate');click('confirm:asset');click('confirm:window');click('select:'+(incident.component==='ram0'?'ram1':'ram0'));click('remove');assert(!removed.size);assert(currentScore()<100);click('confirm:esd');click('remove');assert(!removed.size);
click('powerToggle');click('feeds');openEnds();click('remove');click('align:1');click('replace');lockEnds();assert(work.penalties.some(x=>x[0].includes('Wasted')));assert(!repaired);click('stop');click('abandon');
for(let kind of ['feed','supply','media']){
 let c=cases.find(x=>x.kind===kind);click('scenario:'+c.index);click('locate');for(let k of ['asset','window','esd'])click('confirm:'+k);
 click('probe:'+(kind==='media'?'disk':'power'));click('probe:log');
 click('select:'+(kind==='media'?'drive'+(Number(incident.component.slice(5))^1):'psu1'));click('remove');assert(!removed.size);assert.equal(currentScore(),75);click('stop');click('abandon');
}
let v=cases.find(x=>x.kind==='vlan');click('scenario:'+v.index);click('locate');
click('term');for(let cmd of Object.keys(commandMap)){shellCommand(cmd);assert(!historyText.includes('undefined'))}
assert(!pingOK());click('probe:switch');click('confirm:asset');click('confirm:window');click('confirm:esd');click('choose:route');assert(!repaired);
for(const key of ['link','addr','arp','switch'])click('probe:'+key);
click('choose:route');assert(!pingOK()&&!repaired);
click('choose:vlan');assert(!repaired,'Rejected Assessment action needs new evidence');
click('probe:usage');click('choose:vlan');assert(!repaired,'Unrelated evidence cannot unlock another response');
click('probe:switch');click('choose:vlan');assert(pingOK());click('finish');assert(incident);shellCommand('ping 10.20.0.15');assert(work.proof);
click('tickets');click('reason:0');click('finish');assert(!work.proof&&incident);
click('reason:1');click('finish');assert(incident&&!work.proof);
click('probe:switch');assert(!work.proof);click('probe:ping');assert(work.proof);
const oldReference=journal().samples[0].seq;
click('attach:'+oldReference);assert(work.attachment);
click('probe:ping');assert(!work.attachment);click('attach:'+oldReference);assert(!work.attachment);
click('abandon');
console.log('PASS rejected Assessment response and finding require fresh, relevant readings');
click('progress');click('library');click('difficulty:Learn');click('learn');
for(let i=0;i<modules.length;i++){click('lesson:'+i);click('answer:1');assert(progress.missed[i]);click('lesson:'+i);click('answer:0');assert(progress.lessons[i])}
for(let k of Object.keys(paths)){click('flow:'+k);click('play');step(55);assert.equal(pathStep,1);click('prev');assert.equal(pathStep,0);click('next');assert.equal(pathStep,1)}
click('reset');click('dictionary');click('close');step(50);
console.log('PASS shift, ESD, unnecessary replacement, redundancy, CLI, VLAN, closeout, 15 lessons and 7 system paths');

click('power');click('powerToggle');click('feeds');click('select:cpu0');click('remove');assert(!removed.size);
click('select:sink0');liftCooler();click('select:cpu0');click('remove');step(26);assert.equal(removed.size,2);
click('select:sink0');click('reseat');assert(removed.has('sink0'));click('select:cpu0');click('reseat');step(25);click('select:sink0');refitCooler();
assert(!removed.size);click('power');click('feeds');click('powerToggle');click('lid');step(55);assert.equal(cover,0);
click('lid');step(55);assert.equal(cover,1);click('settings');click('quality:ultra');step();assert.equal(quality,'ultra');
console.log('PASS CPU and heatsink order, cover animation, graphics setting');
click('select:fan1');click('solo');step();assert.equal(only,'fan1');click('spin');step(4);assert(spinPhase>0);click('spin');
const phase=spinPhase;step(4);assert.equal(spinPhase,phase);
click('reset');click('power');click('powerToggle');click('feeds');click('select:ram0');step();click('remove');assert(!removed.size);
click('latch:0');step(21);click('remove');assert(!removed.size);
assert(getScene('high',distance).shift[4*clipStart]<-.6);assert.equal(getScene('high',distance).shift[4*clipStart+4],0);
click('latch:1');step(21);click('remove');step(26);
const state=getScene('high',distance);
assert(state.shift[4*clipStart]<-.6);assert(state.shift[4*clipStart+4]>.6);assert(Math.abs(state.shift[4*clipStart+8])<1e-6);
assert(Math.hypot(...sub(target,add(bounds.ram0.p,catalog.ram0.dir)))<1e-6);
click('align:0');click('reseat');assert(removed.has('ram0'));click('align:1');click('reseat');step(28);
click('feeds');assert(isolated);click('latch:1');click('latch:0');click('feeds');assert(isolated);
click('checkSeat');step(20);assert(!clipBlock());assert.equal(getScene('high',distance).shift[4*clipStart+4],0);
console.log('PASS fan rotation, matching latch pair, camera follows removed DIMM');
click('select:nic');click('station');click('remove');assert(!removed.size);
click('select:riser');click('remove');assert(!removed.size);raiseCage();click('remove');step(22);
click('select:nic');click('remove');step(22);assert.equal(removed.size,2);
click('select:riser');click('reseat');assert(removed.has('riser'));
click('select:nic');click('reseat');step(22);click('select:riser');click('reseat');step(26);lockCage();assert(!removed.size);
click('select:sink0');liftCooler();assert.deepEqual(displacement("pipe"),displacement("sink0"));refitCooler();
click("hall");rail={id:"B03 / U19–20",t:.91};step();const moving=getScene("high",900);assert(moving.shift[4]<0);assert(moving.shift[8]>1.5);step(60);assert.equal(active,"B03 / U19–20");assert.equal(rail,null);console.log("PASS riser order, cooler movement, rack hinge and extension");
// Service regressions. Use delegated actions, including attempts that bypass hidden buttons.
canvas.clientWidth=1280;canvas.clientHeight=740;
click('reset');step(50);
const origin=active;
{
 // The pull preview must never mutate inventory. Only release beyond the
 // detent should reach the same service command used by the inspector.
 const tool=$('pullTool');
 const stroke=(distance,cancel=false)=>{
   const a=parseFloat($('pullArrow').style.transform.slice(7));
   const p=event(200+distance*Math.cos(a),200+distance*Math.sin(a));
   tool.emit('pointerdown',event(200,200));tool.emit('pointermove',p);step();
   assert(!removed.size);tool.emit(cancel?'pointercancel':'pointerup',p);step(26);
 };
 for(const id of ['drive0','psu0','ram3','fan1']){
   const psu=id.startsWith('psu'),ram=id.startsWith('ram'),fan=id.startsWith('fan');
   click('select:'+id);step();assert(tool.hidden);assert.equal(!$('plugTool').hidden,psu);
   if(ram||fan){click('powerToggle');click('feeds')}
   if(ram){click('latch:0');step(18);assert(tool.hidden);click('latch:1')}
   else click(psu?'lead':'handle');
   step(18);assert(!tool.hidden,id);assert(tool['aria-label'].includes(byName(id)));
   stroke(-100);stroke(8);stroke(110,true);assert(!removed.size);
   stroke(110);assert(removed.has(id));assert(tool.hidden);assert($('plugTool').hidden);
   if(ram)click('align:1');else if(!psu)click(fan?'orient:rear':'orient:rails');
   click('reseat');step(28);assert(!removed.size);assert(tool.hidden);
   if(ram){click('latch:0');click('latch:1');click('checkSeat')}
   else click(psu?'lead':'handle');
   step(20);if(ram||fan){click('feeds');click('powerToggle')}
   assert(!powerOff&&!lead&&!grip&&!clipBlock());
 }
 console.log('PASS projected lead and extraction controls, direction, cancellation and safe return for four part types');
}
for(let id of handleIds){
 const fan=id.startsWith('fan'),i=handleIds.indexOf(id),j=4*(handleStart+i);
 const rig=hardware.filter(o=>o.g===handleStart+i);
 assert(rig.length>=10&&rig.every(o=>o.id===id));
 click('select:'+id);step(2);
 if(fan){
   click('handle');assert(!grip);assert($('gripTarget').hidden);
   click('powerToggle');click('handle');assert(!grip);
   click('feeds');step(2);assert(isolated);
 }
 assert(!$('gripTarget').hidden,id);
 assert(content.innerHTML.includes('data-action="handle"'));
 click('remove');assert(!removed.size);
 click('handle');step(1);
 const opening=getScene('high',distance).shift;
 assert(opening[j]>0&&opening[j]<hingeSpec(id).angle);
 assert.equal(opening[j+3],groupOf[id]);
 click('remove');assert(!removed.size);step(18);
 assert(Math.abs(getScene('high',distance).shift[j]-hingeSpec(id).angle)<1e-5);
 click('select:'+ (fan?'drive0':'drive'+(Number(id.slice(5))^1)));
 click('handle');assert.equal(grip.id,id);
 click('select:'+id);click('lid');assert(coverTarget);
 click('remove');step(28);assert(removed.has(id));assert($('gripTarget').hidden);
 assert.deepEqual(displacement(id),catalog[id].dir);
 click('handle');assert.equal(grip.id,id);
 click(fan?'orient:front':'orient:tilt');click('replace');assert(removed.has(id));
 click(fan?'orient:rear':'orient:rails');click('reseat');assert(!removed.size);
 click('handle');assert(grip);step(26);
 if(fan){
   click('feeds');assert(isolated);click('powerToggle');assert(powerOff);
 }else{
   assert.equal(health(Number(id.slice(5))),'Unlatched');
   assert.equal(mirrorState(Number(id.slice(5))&~1),'Degraded');
 }
 click('handle');step(25);assert(!grip);
 assert.equal(getScene('high',distance).shift[j],0);
 if(fan){click('feeds');click('powerToggle');assert(!powerOff)}
}
console.log('PASS all 15 handle rigs, on-model targets, wrong orientation, premature pulls and locks, unlatched reads');
click('select:psu0');click('remove');assert(!removed.size);
click('lead');step(18);assert(!hasAC(0)&&hasAC(1));assert(readout('power').includes('420 W'));assert.equal(watts(1),420);assert.equal(watts(0),0);assert(powerBalance().includes('Redundancy lost'));
assert.equal(getScene('high',distance).shift[4*groupOf.cord0+3],-1);
click('select:psu1');click('lead');click('remove');assert(!removed.size&&hasAC(1));
click('select:psu0');click('remove');step(22);click('lead');assert(removed.has('psu0')&&!hasAC(0));
click('reseat');step(22);assert(!hasAC(0));click('hall');click('server');step(46);
assert(!hasAC(0)&&lead.action==='reseat');
click('select:psu0');click('lead');step(20);assert(!lead&&hasAC(0));
assert.equal(getScene('high',distance).shift[4*groupOf.cord0+3],0);
assert(!readout('power').includes('420 W'));assert.equal(watts(1),210);assert.equal(watts(0),210);assert(powerBalance().includes('Load shared'));
click('powerToggle');click('feeds');click('select:sink0');liftCooler();
click('feeds');assert(isolated);refitCooler();click('feeds');click('powerToggle');assert(!powerOff);
console.log('PASS single lead, load transfer, standby and internal reassembly protections');
const media=cases.find(t=>t.kind==='media');
enter(media.server);step(55);
click('select:drive6');click('handle');step(14);assert(grip);
click('scenario:'+media.index);assert(!grip);step(53);
click('select:'+media.component);click('handle');assert(!grip);
for(let k of ['asset','window','esd'])click('confirm:'+k);
click('select:'+media.component);click('handle');assert(!grip);
for(let k of media.required)click('probe:'+k);
click('select:drive2');click('handle');assert(!grip);
click('select:'+media.component);click('handle');step(16);click('remove');step(22);
click('orient:rails');click('replace');step(22);assert(!repaired&&!recoveryPending());
click('rebuild');click('probe:disk');assert(!rebuild&&!work.proof);
click('hall');click('server');step(55);assert.equal(grip.action,'replace');
click('select:'+media.component);click('handle');step(17);assert(repaired&&recoveryPending());
click('rebuild');click('select:drive2');click('handle');assert(!grip);
click('probe:disk');assert(!work.proof);click('rebuild');click('probe:disk');assert(work.proof);
click('abandon');assert.equal(grip.id,'drive6');click('select:drive6');click('handle');assert(!grip);
enter(origin);step(52);assert(!grip&&!lead&&!powerOff&&!removed.size);
console.log('PASS work-order gates, mirror protection, deferred repair, rack state and same-rack sandbox restore');
click('select:riser');click('lever');assert(!bench.lever);
click('powerToggle');click('feeds');click('lever');assert(!bench.lever);
click('station');raiseCage();assert.equal($('tool0').dataset.action,'lever');
click('remove');step(25);click('select:loom');click('plug:0');assert(!bench.plugs);
click('tagPair');step();assert.equal($('tool1').dataset.action,'plug:1');
click('plug:0');step(16);assert(pathOpen(0)&&!pathOpen(5));
click('select:raid');click('remove');assert(!removed.has('raid'));
click('select:loom');click('plug:1');step(16);click('select:raid');click('remove');step(24);
assert(removed.has('raid'));click('hall');click('server');step(52);assert.equal(bench.plugs,3);
click('select:loom');click('plug:0');assert.equal(bench.plugs,3);
click('select:raid');click('reseat');step(25);
click('select:riser');click('reseat');assert(removed.has('riser'));
click('select:loom');click('plug:1');click('plug:0');step(18);
click('select:riser');click('reseat');step(25);click('lid');assert(coverTarget);lockCage();
click('select:sink1');step();click('bolt:1');assert.equal(bench.loose[1],0);
assert.equal($('tool3').dataset.action,'bolt:4');
liftCooler();click('interface:fresh');click('reseat');assert(removed.has('sink1'));
refitCooler();click('feeds');click('powerToggle');assert(!powerOff&&!removed.size);
console.log('PASS cold preparation, two cable paths, cage lock, both coolers and premature actions');
const benchSnapshot=()=>JSON.stringify([active,powerOff,isolated,[...removed],grip,lead,bench,unlocked,[...pendingSeat],rebuild,[...evidence],events,readout('disk'),readout('power'),readout('thermal'),readout('memory')]);
const pristine=benchSnapshot();
const tryLab=i=>{click('learn');assert(content.innerHTML.includes('experiment:'+i));click('experiment:'+i);step(32);assert.equal(page,'experiment');assert.equal(trial,i)};
const vary=k=>{click('vary:'+k);step(2);assert(!content.innerHTML.includes('undefined'))};
function verifyCheck(key,correct){
 const m=trialModel();assert.equal(m.check.key,key);
 const data=getScene('high',distance);paintTrial(data);
 for(const [id,value] of Object.entries(m.marks))assert.equal(data.shift[groupOf[id]*4+3],value);
 click('judge:'+((correct+1)%3));assert(!progress.practicals[key]);assert(content.innerHTML.includes('Try again'));
 click('judge:'+correct);assert(progress.practicals[key]);assert(content.innerHTML.includes('Correct.'));
 assert.equal(benchSnapshot(),pristine);
}
tryLab(0);click('judge:1');assert.equal(trialCount(0),0);
vary(0);assert.equal(trialModel().rows[1][1],'10100111');assert.equal(trialModel().rows[2][1],'10100110');verifyCheck('0-0',1);
vary(7);vary(3);assert.equal(trialState.bits,129);assert.equal(trialModel().rows[2][1],'Blocked');verifyCheck('0-1',0);
vary(0);vary(7);assert.equal(trialState.bits,0);
tryLab(1);vary('fail');vary('copy');assert.equal(trialState.copy,-1);
vary('fit');vary('copy');vary('copy');assert.equal(trialState.copy,50);verifyCheck('1-0',2);
vary('second');vary('copy');assert.equal(trialState.copy,50);assert.equal(trialModel().rows[2][1],'Unavailable');
click('experiment:1');vary('fail');vary('fit');for(let n=0;n<4;n++)vary('copy');
assert.equal(trialState.copy,100);vary('second');assert.equal(trialModel().rows[2][1],'1.92 TB');verifyCheck('1-1',0);
tryLab(2);vary('B');vary('980');assert.equal(trialModel().bars[0][1],980);
assert.equal(trialModel().check.answers[1],'120 W');verifyCheck('2-0',1);
vary('1400');assert.equal(trialModel().rows[2][1],'Overload trip');verifyCheck('2-1',2);
vary('A');assert.equal(trialModel().rows[2][1],'No input');vary('A');vary('B');assert.equal(trialModel().bars[1][1],700);
tryLab(3);vary(1);assert.equal(trialModel().rows[0][1],'35 / 35 °C');verifyCheck('3-0',1);
vary(2);assert.equal(trialModel().marks.fan2,5);verifyCheck('3-1',0);
vary(3);assert.equal(trialModel().check.right,2);assert.equal(trialModel().marks.sink0,104);
click('progress');assert(content.innerHTML.includes('8 / 8 checks'));assert.equal(benchSnapshot(),pristine);
for(let i=0;i<4;i++){click('lesson:'+practicals[i][2]);assert(content.innerHTML.includes('experiment:'+i))}
click('reset');click('powerToggle');click('experiment:0');assert.notEqual(page,'experiment');assert(powerOff);click('powerToggle');
click('difficulty:Assessment');click('scenario:0');click('locate');const live=benchSnapshot();
click('experiment:2');click('vary:A');click('judge:1');assert.notEqual(page,'experiment');assert.equal(benchSnapshot(),live);
click('abandon');console.log('PASS four experiment views, eight checks, retries, transitions, fault isolation and assessment guard');
{
click('difficulty:Learn');
function openFault(k){
 click('scenario:'+cases.find(c=>c.kind===k).index);click('locate');step(28);
 for(const key of ['asset','window','esd'])click('confirm:'+key);
}
for(const k of ['cpuBoot','bios','boot']){
 openFault(k);click('startup');
 assert(!booted()&&bmcOnline());assert(bootTrace().includes('STOP'));assert(!bootTrace().includes('Linux started'));
 assert(shellCommand('ipmitool sensor').includes('unavailable'));assert.equal(journal().samples.length,0);
 assert.equal(evidence.size,0);click('choose:'+incident.due);assert(!repaired);
 for(const p of incident.required)click('probe:'+p);
 click('choose:'+incident.due);assert(repaired&&!work.proof);
 click('snapshots');assert(!work.proof);
 if(k==='boot'){
  assert.equal(journal().boot,2);assert(bootTrace().includes('Linux started'));
  assert.equal(shellCommand('hostname'),active);assert(!work.proof);
 }else assert(!booted());
 click('fresh:post');assert(work.proof.includes(active));assert.equal(page,'diag');
 click('snapshots');assert(content.innerHTML.includes(k==='boot'?'Earlier':'Unchanged'));
 click('abandon');
}
openFault('worker');click('probe:free');const low=output;
assert.equal(shellCommand('free -h'),low);assert.equal(shellCommand('systemctl status worker.service'),readout('process'));
click('diag');assert.equal(currentProbe,'free');assert.equal(output,low);
click('choose:service');click('snapshots');assert(!work.proof);
shellCommand('history');shellCommand('help');shellCommand('top');assert(!work.proof);
assert.notEqual(shellCommand('free -h'),low);assert(work.proof.includes('CLI'));
click('snapshots');assert(content.innerHTML.includes('Earlier'));click('powerToggle');assert(!work.proof&&powerOff);
assert.equal(hostStatus(),'Standby');
const portStatus=()=>getScene('high',200).shift[groupOf.mgmt*4+3];
assert.equal(portStatus(),0);click('startup');click('select:bmc');assert.equal(only,'bmc');click('startup');click('select:mgmt');assert.equal(only,'');
assert(bootTrace().includes('waiting for start'));
assert(shellCommand('free -h').includes('unavailable'));assert(sample('post').includes('Standby'));
click('feeds');assert(!bmcOnline());assert.equal(portStatus(),2);assert(sample('log').includes('No standby'));assert(!work.proof);
click('powerToggle');assert(powerOff);click('feeds');click('powerToggle');assert(booted());
assert(sample('log').includes('Shutdown'));assert.equal(journal().boot,2);
click('snapshots');assert(!work.proof);click('fresh:free');assert(work.proof.includes('boot 2'));
click('abandon');
openFault('mount');assert(shellCommand('findmnt /data0').includes('No mount'));
assert(!shellCommand('lsblk').includes('/data0'));assert(!shellCommand('df -h').includes('/data0'));
assert(!evidence.has('disk'));click('choose:mount');assert(!repaired);
click('probe:disk');click('choose:mount');assert(shellCommand('findmnt /data0').includes('/dev/vd0'));
assert(!work.proof);assert(shellCommand('df -h').includes('/data0'));assert(work.proof);
click('abandon');
openFault('rotor');click('probe:thermal');assert.equal(shellCommand('sensors'),output);
assert.equal(shellCommand('ipmitool sensor'),output);assert(output.includes('Fan 3   0 RPM'));
click('hall');click('server');click('term');assert(historyText.includes('ipmitool sensor'));
shellCommand('<b>test</b>');click('term');assert(content.innerHTML.includes('&lt;b&gt;test'));
const field={id:'cmd',value:'draft'};
const arrow=key=>document.emit('keydown',{target:field,key,preventDefault:()=>{}});
arrow('ArrowUp');assert.equal(field.value,'<b>test</b>');arrow('ArrowDown');assert.equal(field.value,'draft');
shellCommand('clear');assert(!historyText);assert(shellCommand('history').includes('sensors'));
const original=active;enter(cases.find(c=>c.server!==original).server);click('term');
assert(!historyText.includes('ipmitool sensor'));enter(original);click('term');assert(historyText.includes('ipmitool sensor'));
for(let i=0;i<55;i++)shellCommand('sensors');
assert.equal(journal().cmds.length,40);assert.equal(journal().samples.length,48);click('abandon');
click('term');assert(!historyText.includes('ipmitool sensor'));
console.log('PASS startup stops, CLI and BMC parity, wrong actions, boot-specific proof, history limits, recall and isolation');
}
{
 assert(!incident);enter(cases[0].server);
 const host=active,pc=$('patchCanvas'),panel=$('patchPanel');
 const rackButton=k=>click('rackDo:'+k);
 pc.clientWidth=1024;pc.clientHeight=680;
 click('rack');assert(patchLab.visible()&&$('workspace').hidden);renderRackFrame();
 assert.equal(patchLab.port(),18);assert.equal(patchLab.info('s18').path[1],'A07');
 assert(panel.innerHTML.includes('S1/18'));
 // Projected socket centres at the initial desktop view.
 pc.emit('pointermove',{clientX:666,clientY:56+306,pointerType:'mouse'});
 assert($('patchTip').textContent.includes('Switch S1 / 18'));
 pc.emit('pointerdown',event(520,56+306));pc.emit('pointerup',event(520,56+306));
 assert(panel.innerHTML.includes('Switch S1 / 12'));
 assert.equal(patchLab.port(),18);rackButton('unplug');assert.equal(patchLab.port(),18);
 rackButton('at-host');rackButton('trace');winKey('KeyX');renderRackFrame();
 assert.equal(($('patchModes').innerHTML.match(/aria-pressed="true"/g)||[]).length,2);
 rackButton('zoom');renderRackFrame();rackButton('reset');renderRackFrame();
 rackButton('move');assert(carrier()&&!pingOK());assert(sample('switch').includes('VLAN 30'));
 assert(shellCommand('ip link').includes('LOWER_UP'));assert(shellCommand('ip neigh').includes('INCOMPLETE'));
 rackButton('test');assert(!patchLab.data().verified);
 rackButton('unplug');assert.equal(patchLab.port(),0);
 assert(!carrier()&&shellCommand('ethtool eno1').includes('NO-CARRIER'));
 assert(sample('switch').includes('disconnected'));renderRackFrame();
 rackButton('at-s12');rackButton('plug');assert.equal(patchLab.port(),0);
 rackButton('at-s2');rackButton('plug');rackButton('test');assert(pingOK()&&!patchLab.data().verified);
 rackButton('unplug');rackButton('at-s16');rackButton('plug');
 assert(!patchLab.data().verified);rackButton('test');
 assert(patchLab.data().verified&&panel.innerHTML.includes('Exercise verified'));
 assert(shellCommand('ping 10.20.0.15').includes('4 received'));
 rackButton('break');assert(!carrier()&&!pingOK());assert(readout('switch').includes('open pair'));
 rackButton('unplug');rackButton('at-s18');rackButton('plug');assert(!carrier());
 rackButton('unplug');rackButton('replace');assert(!carrier());
 rackButton('at-s18');rackButton('plug');rackButton('test');assert(patchLab.data().verified);
 pc.clientWidth=364;pc.clientHeight=323;renderRackFrame();
 rackButton('unplug');click('term');assert.equal(page,'term');assert(!patchLab.visible());
 assert(shellCommand('ping 10.20.0.15').includes('100% loss'));
 enter(cases[1].server);assert(carrier()&&pingOK());enter(host);assert(!carrier());
 begin(0);assert(carrier());click('rack');rackButton('unplug');assert(carrier());click('tickets');
 assert(!patchLab.visible());restoreLab();assert(!carrier());
 click('rack');rackButton('free');winKey('Escape');assert(!patchLab.visible());assert(carrier());
 const vc=cases.find(t=>t.kind==='vlan');enter(vc.server);begin(vc.index);
 click('rack');rackButton('move');assert(carrier()&&!pingOK());assert.equal(patchLab.port(),18);
 repaired=true;assert.equal(patchLab.port(),16);assert(pingOK());click('server');restoreLab();
 console.log('PASS rack picking, hover, X-ray, focus, isolation, VLAN and cable repairs, blocked ports, CLI, per-host and ticket boundaries');
}
{
 enter(cases[0].server);assert(booted()&&pingOK());
 const host=active;
 click('term');
 assert(content.innerHTML.includes('arp -a')&&content.innerHTML.includes('ip neigh show'));
 assert(shellCommand('help').includes('arp -n'));
 const ip='10.20.0.15',mac='02:00:00:20:00:15';
 shellCommand('ping '+ip);
 for(const cmd of ['arp','arp -a','arp -n','arp -an','arp -na','arp -a -n','ip neigh','ip neigh show','ip neighbor show dev eno1','ip n']){
  const result=shellCommand(cmd);
  assert(result.includes(mac)&&result.includes('eno1'),cmd+" "+result);
  assert.equal(journal().samples[0].value,result);assert.equal(journal().samples[0].key,'arp');
 }
 assert(shellCommand('arp -a').includes('peer.lab ('+ip+')'));
 assert(shellCommand('arp -n').includes(ip));
 assert(shellCommand('arp   -an').includes('? ('+ip+')'));
 assert(shellCommand('arp bogus').includes('Unsupported'));
 shellCommand('ip neigh flush dev eno1');
 assert(shellCommand('arp -a').includes('No neighbour'));assert(sample('arp').includes('No neighbour'));
 shellCommand('ping 10.40.0.9');
 const gateway=shellCommand('arp -n');assert(gateway.includes('10.20.0.1 ')&&!gateway.includes('10.40.0.9')&&!gateway.includes(ip));
 shellCommand('ping -c 4 '+ip);assert(shellCommand('ip neigh show').includes(mac));
 click('rack');click('rackDo:move');click('term');shellCommand('ping '+ip);
 assert(shellCommand('arp -a').includes('<incomplete>'));
 assert(shellCommand('ip neigh').includes('INCOMPLETE'));
 assert(!shellCommand('arp -n').includes(mac));
 click('rack');click('rackDo:free');click('term');shellCommand('ping '+ip);
 assert(shellCommand('arp -a').includes(mac));
 shellCommand('ip neigh flush dev eno1');enter(cases[1].server);shellCommand('ping '+ip);
 enter(host);assert(shellCommand('arp -a').includes('No neighbour'));
 const ticket=cases.find(t=>t.kind==='vlan');enter(ticket.server);begin(ticket.index);
 assert(shellCommand('arp -a').includes('<incomplete>'));assert(evidence.has('arp'));
 assert(!work.proof);restoreLab();
 console.log('PASS ARP aliases, cache flush, local vs routed lookup, history, VLAN, ticket evidence and host isolation');
}
{
 enter(cases[0].server);step(20);assert(!incident&&booted()&&pingOK());
 assert(!$('guideLaunch').hidden);
 const labBench=()=>JSON.stringify([active,powerOff,isolated,[...removed],journal(),patchLab.data(),trial,trialState]);
 const untouched=labBench();
 click('guideResume');step(50);assert.equal(page,'guide');
 assert(!content.innerHTML.includes('undefined'));
 click('guideNext');assert.equal(coach.count(),0);
 click('guidePick:drive2');assert(content.innerHTML.includes('Try again'));
 click('guideHint');step(5);assert(!$('guidePin').hidden);
 click('guideFit');step(3);
 click($('guidePin').dataset.action);
 assert(content.innerHTML.includes('Correct'));
 click('guideNext');click('server');assert(!page);
 click('guideResume');step(30);assert(content.innerHTML.includes('Find a memory stick'));
 click('guidePick:ram6');click('guideNext');step(30);
 tap(...project(bounds.drive2.p));assert(content.innerHTML.includes('Correct'));
 click('guideNext');click('guideAnswer:0');assert(!coach.count());
 click('guideAnswer:1');assert.equal(coach.count(),1);
 click('guideRecall:0');click('guideAnswer:1');assert(progress.firstLabs.review[0]&&!progress.firstLabs.recall[0]);
 click('guideAnswer:2');assert(progress.firstLabs.recall[0]&&!progress.firstLabs.review[0]);
 let checkpoints=4;
 for(let l=1;l<firstLabs.length;l++){
  click('guideStart:'+l+'-0');
  for(const [j,s] of firstLabs[l].steps.entries()){
   step(18);assert.equal(page,'guide');assert(content.innerHTML.includes(s.ask),s.ask);
   assert(!content.innerHTML.includes('undefined'));checkpoints++;
   if(s.cmd){
    coach.submit('wrong');assert(content.innerHTML.includes('Try again'));
    if(s.independent){assert(!content.innerHTML.includes('guideExample'));click('guideHint');assert(content.innerHTML.includes('guideExample'))}
    if(l===4&&j===0)click('guideExample');else coach.submit(s.cmd);
    assert(content.innerHTML.includes('$ '+s.cmd));
    if(s.cmd.startsWith('ping'))assert(content.innerHTML.includes('4 received'));
    if(s.cmd==='arp -a')assert(content.innerHTML.includes('02:00:00:20:00:15'));
   }else{
    if(s.read==='arp -n')assert(content.innerHTML.includes('10.20.0.1 '));
    if(s.read==='ip neigh')assert(content.innerHTML.includes('INCOMPLETE'));
    if(s.read==='switch')assert(content.innerHTML.includes('VLAN 30'));
    click('guideAnswer:'+((s.right+1)%s.choices.length));assert(content.innerHTML.includes('Try again'));
    assert(!progress.firstLabs.passed[l+'-'+j]);
    click('guideAnswer:'+s.right);
    if(l===1&&j===2)assert(content.innerHTML.includes('Overload trip'));
    if(s.move)assert(content.innerHTML.includes('S1/16   access VLAN 20'));
   }
   if(firstLabs[l].network){
    click('guideHop:1');assert(content.innerHTML.includes('class="journey" open'));
    if(l===5&&j===1)assert(content.innerHTML.includes('VLAN 30'));
    click('guideHop:2');assert(content.innerHTML.includes('aria-pressed="true"'));
   }
   step(2);assert(content.innerHTML.includes('Correct'));
   assert(progress.firstLabs.passed[l+'-'+j]);
   assert.equal(guidedNetwork,null);assert.equal(labBench(),untouched);
   if(j+1<firstLabs[l].steps.length)click('guideNext');
  }
  click('guideRecall:'+l);click('guideAnswer:'+recapCards[l][2]);assert(progress.firstLabs.recall[l]);
 }
 assert.equal(checkpoints,23);assert.equal(coach.count(),6);click('learn');assert(content.innerHTML.includes('All six labs complete'));
 assert.equal(labBench(),untouched);
 click('guideTicket');click('locate');assert.equal(incident.kind,'vlan');assert.equal(level,'Learn');
 assert(content.innerHTML.includes('Confirm this server'));click('confirm:asset');
 click('coachCheck:switch');assert(!evidence.size);
 for(const k of incident.required){assert(content.innerHTML.includes('coachCheck:'+k));click('coachCheck:'+k);assert(evidence.has(k))}
 click('confirm:window');click('confirm:esd');click('response');click('choose:vlan');
 assert(!work.proof);click('coachCheck:ping');assert(work.proof.includes('4 received'));
 assert(content.innerHTML.includes('Write a short handover'));click('abandon');
 for(const c of cases){
  level='Learn';enter(c.server);begin(c.index);click('confirm:asset');
  for(const k of c.required){
   assert(readFor[k]&&readFor[c.post]);assert(content.innerHTML.includes('coachCheck:'+k),c.title+' '+k);
   click('coachCheck:'+k);assert(evidence.has(k));
  }
  assert(!content.innerHTML.includes('undefined'));click('abandon');
 }
 for(const l of ['Practice','Assessment']){
  level=l;begin(0);click('locate');click('confirm:asset');
  assert(!content.innerHTML.includes('coachCheck:'));click('guideResume');assert.equal(page,'tickets');
  click('coachCheck:'+incident.required[0]);assert.equal(evidence.size,0);click('abandon');
 }
 console.log('PASS 23 guided tasks, 6 recall cards, real model picking, hints, resume, CLI sandbox isolation, all 50 ticket prompts and assessment isolation');
}
`,ctx);
console.log(frames,'simulated frames without exceptions');
vm.runInContext(`
{
 const go=id=>click('field:'+id),has=s=>assert(content.innerHTML.includes(s),s+' missing from '+content.innerHTML.slice(0,200));
 level='Learn';click('learn');has('Operations lab');go('home');
 for(let mode=0;mode<3;mode++){
  go('mode'+mode);
  for(let i=0;i<14;i++){
   go(i===13?'quiz':'job'+i);
   if(mode===1){go('hint');go('pick1');has('Review')}
   if(mode===2)assert(!content.innerHTML.includes('Technician handbook'));
   for(let j=0;j<(i===13?13:7);j++)go('pick0');
   has(mode===1?(i===13?'92 / 100':'86 / 100'):'100 / 100');
   go('home');
  }
 }
 go('job7');go('pick1');assert(!content.innerHTML.includes('Your choice'));
 for(let i=1;i<7;i++)go('pick0');has('Your choice');has('86 / 100');go('home');
 go('network');has('255.255.255.192');go('next');has('Who has 10.20.0.1');go('next');has('ARP reply');
 go('next');has('TTL 64');go('next');has('63');go('p24');go('next');has('Who has 10.20.0.78');
 go('vlan');go('next');go('next');has('Timeout');go('wire');go('next');has('no carrier');
 go('wire');go('vlan');go('s7');has('10.20.0.15');go('protocol');go('next');go('next');go('next');has('TCP 51000');
 go('home');go('cable');go('test');has('open');
 for(const [i,map] of [[0,'01234567'],[1,'25034167']]){
  go('std'+i);for(const n of map)go('pin'+n);go('test');has('Continuity passed');
 }
 go('std0');for(const n of '10234567')go('pin'+n);go('test');has('Check pin 1');
 console.log('PASS 13 operations orders and network checks in three modes, feedback, packet state, binary controls, wire maps');
 go('home');click('server');enter('B01 / U01–02');
 const sh=s=>shellCommand(s);
 for(const cmd of ['ip addr','ip link','ip route','ip neigh','arp -a','arp -n','ping peer.lab','traceroute 10.40.0.9','nslookup peer.lab','dig peer.lab','ethtool eno1','lsblk','lspci','dmidecode','dmesg','journalctl','top','free -h','df -h','cat /etc/hostname','pwd']){
  const out=sh(cmd);assert(out&&!/Unsupported|unavailable|Unknown check/.test(out),cmd+' '+out);
 }
 assert(sh('explain chmod').includes('owner'));assert(sh('dig unknown.lab').includes('NXDOMAIN'));
 sh('mkdir notes');sh('chmod 700 notes');assert(sh('ls -l').includes('drwx------'));sh('cd notes');
 assert.equal(sh('pwd'),'/home/tech/notes');sh('cd ..');sh('chmod 600 notes');assert(sh('cd notes').includes('Permission denied'));
 assert(sh('cat /etc/missing').includes('No such file'));assert(sh('mkdir /etc/test').includes('denied'));
 enter('B02 / U01–02');assert(!sh('ls').includes('notes'));
 for(const [kind,cmd,needle] of [['gateway','traceroute 10.40.0.9','unreachable'],['resolver','dig peer.lab','no resolver'],['vlan','traceroute 10.40.0.9','* * *'],['boot','journalctl','unavailable']]){
  const c=cases.find(x=>x.kind===kind);enter(c.server);begin(c.index);assert(sh(cmd).includes(needle),kind);click('abandon');
 }
 console.log('PASS shell coverage, permissions, path and host isolation, gateway, DNS, VLAN and boot faults');
}
`,ctx);
vm.runInContext(`
{
 const go=id=>click('field:'+id), has=str=>content.innerHTML.includes(str);
 click('learn');go('home');assert(has('field:lease'));go('lease');
 const faults=new Set();
 for(let i=0;i<3;i++){
  go('lcCause0');assert(has('Collect all three'));
  go('lcLog');go('lcPorts');go('lcPool');
  const f=has('Stopped')?0:has('· 0 free')?1:2;
  const prior=progress.field?.['lease'+f];
  faults.add(f);go('lcCause'+((f+1)%3));assert(has('lcCause0'));
  go('lcCause'+f);assert(has('lcPredict0'));
  go('lcPredict'+Number(f===0));
  if(!f){
   assert(has('T1 · 4 h'));go('lcFix');assert(has('lcTick'));
   go('lcTick');assert(has('T2 · 7 h'));go('lcTick');assert(has('169.254.8.10'));
  }else assert(has('Renewed · 4 h')&&!has('lcTick'));
  go('lcFix');go('lcCheck0');assert(has('lcCheck1'));go('lcCheck1');
  go('lcPingA');assert(has('No route to 10.20.0.1')&&!has('Verified ·'));
  go('lcNext');assert(has('lcRenewA'));go('lcRenewA');
  assert(has('DHCP ACK')&&!has('lcRenewA')&&has('Ping pending'));
  go('lcPingA');go('lcPingA');assert(!has('Verified ·')&&has('lcPingB'));
  if(!f){
   go('lcPingB');assert(has('lcRenewB')&&has('169.254.8.10')&&!has('Verified ·'));
   go('lcRenewB');assert(has('DHCP ACK')&&!has('Verified ·'));
  }else assert(!has('lcRenewB'));
  assert.equal(progress.field?.['lease'+f],prior);
  go('lcPingB');assert.equal(progress.field['lease'+f].score,33);
  assert(has('Verified · 1/3')&&has('10.20.0.14')&&!has('169.254'));
  go('home');assert(has('DHCP results · '+(i+1)+' of 3'));go('lcContinue');assert(has('lcPorts'));
 }
 assert.equal(faults.size,3);go('lcReset');assert(has('lcPorts'));go('home');
 console.log('PASS three DHCP lease cases, evidence, T1/T2, expiry, verification and scoring');
}
{
 const go=id=>click('field:'+id);
 click('learn');go('home');go('services');
 for(const [key,expected] of [['trunk','169.254'],['lease','pool is empty'],['dns','Lookup timed out'],['route','No default route'],['pat','198.51.100.3'],['tcp','Reset received']]){
  go('svc'+key);go('probe');assert(content.innerHTML.includes(expected),key);go('svc'+key);
 }
 go('probe');assert(content.innerHTML.includes('41002')&&content.innerHTML.includes('SYN-ACK'));
 for(let i=0;i<15;i++){goLesson(i);assert(content.innerHTML.includes('On shift'))}
 console.log('PASS service path fault injection, NAT and PAT mappings, all 15 applied lesson panels');
}
`,ctx);
vm.runInContext(`
{
 const act=k=>click('bay:'+k),patch=k=>click('rackDo:'+k),s=rackService.state;
 const led=id=>rackService.sceneData('high').shift[groupOf[id]*4+3];
 click('rack');patch('access');assert(carrier()&&!pingOK());
 patch('v20');assert(!pingOK());patch('inspect');patch('at-s12');patch('v20');assert(!pingOK());
 patch('at-s18');patch('replace');patch('unplug');assert.equal(patchLab.port(),18);
 patch('v20');assert(pingOK());assert(!patchLab.data().verified);patch('test');assert(patchLab.data().verified);
 assert.equal(patchLab.vlan(12),20);assert(shellCommand('ping 10.20.0.15').includes('4 received'));
 patch('v30');assert(!patchLab.data().verified);assert(shellCommand('ip link').includes('LOWER_UP'));assert(!pingOK());
 patch('policy');assert(!carrier());patch('refer');assert(!patchLab.data().verified);
 patch('inspect');assert(sample('switch').includes('policy disabled'));patch('replace');patch('unplug');
 assert.equal(patchLab.port(),18);patch('refer');assert(patchLab.data().verified&&!carrier());
 assert(shellCommand('ethtool eno1').includes('NO-CARRIER'));patch('free');assert(pingOK());
 const hostState=()=>JSON.stringify([active,powerOff,isolated,lead,grip,bench,journal(),patchLab.data(),[...removed]]);
 const before=hostState();
 act('open');assert.equal(page,'bay');assert(!patchLab.visible());act('move');step();
 for(const [g,id,x] of [['fan0','nic',133],['fan1','mgmt',-19]]){
  const plug=rackService.objects.find(o=>o.id===g&&o.p[0]===x&&o.s[0]===13);
  assert(plug&&hardware.some(o=>o.id===id&&o.p[0]===plug.p[0]&&o.p[1]===plug.p[1]&&o.s[0]===19));
 }
 assert(Object.values(pack(rackService.objects)).every(arr=>arr.every(Number.isFinite)));
 act('out');act('stop');assert(s().on&&!s().out);
 act('permit');act('lead0');assert(s().connected[0]);act('tag');act('stop');act('lead0');step(8);
 assert.equal(led('cord0'),-1);assert.equal(led('mgmt'),0);
 act('lead1');act('lead2');act('lift');assert(!s().lift);assert.equal(led('mgmt'),2);
 act('lead3');act('out');assert(!s().out);act('lift');act('out');assert(!s().out);step(24);
 act('out');step(8);const z=rackService.sceneData('high').shift[groupOf.board*4+2];assert(z<0&&z>-724);
 act('lead0');act('start');act('in');assert(s().out&&!s().on&&!s().connected[0]);step(20);
 assert.equal(rackService.sceneData('high').shift[groupOf.board*4+2],-724);
 act('in');act('lead0');assert(!s().connected[0]);step(25);
 for(let i=0;i<3;i++)act('lead'+i);
 step(10);act('start');assert(!s().on);act('lead3');step(10);act('start');assert(s().on&&!s().done);
 act('verify');assert(s().done);
 act('loss');act('escalate');assert(!s().done);act('trace');act('swap');assert(!s().done&&content.innerHTML.includes('420 W'));
 act('escalate');assert(s().done);
 act('common');act('trace');act('survives');act('route');assert.equal(s().source[1],0);
 act('predict');act('route');act('verify');assert(!s().done);act('stop');act('route');act('verify');assert(!s().done);
 act('start');act('verify');assert(s().done);click('close');assert.equal(hostState(),before);
 click('scenario:0');act('open');assert.notEqual(page,'bay');click('abandon');
 console.log('PASS VLAN permissions, no-swap escalation, independent paths, power indication, four plugs, supported rail travel and return, ticket isolation');
}
`,ctx);
vm.runInContext(`
{
 const go=id=>click('call:'+id),read=k=>go('read-'+k);
 const confirm=()=>['asset','window','esd'].forEach(k=>click('confirm:'+k));
 const all=()=>['ping','name','remote'].forEach(read);
 const solutions={cord:'cable',disabled:'link',vlan:'vlan',resolver:'dns',gateway:'route'};
 const done=progress.results.length,original=JSON.stringify(cases);
 click('library');assert(content.innerHTML.includes('Start network callout'));
 go('start');const first=work.call.index;click('abandon');go('start');assert.notEqual(first,work.call.index);click('abandon');
 let attempts=0;
 for(let i=0;i<13;i++)for(let order=0;order<=(i>=7?1:0);order++){
  callout.start(i);click('locate');assert.equal(level,'Assessment');assert.equal(page,'tickets');
  const t=work.call,keys=t.pending.slice(),refer=keys.some(k=>!solutions[k]);
  assert.equal(keys.length,i>=7?2:1);
  assert(!content.innerHTML.includes('Suggested action'));
  assert(!shellCommand('help').includes('explain COMMAND'));
  click('rack');click('rackDo:unplug');assert.equal(patchLab.port(),18);click('tickets');
  go('actions');confirm();go('inspect');
  shellCommand('ip addr');read('switch');shellCommand('ip route');shellCommand('ip neigh');
  all();
  assert(Object.values(t.latest).some(r=>/loss|unreachable|no resolver/.test(r.value)));
  if(keys.includes('gateway')){
   assert(!shellCommand('ip route').includes('default'));
   assert(shellCommand('traceroute 10.40.0.9').includes('unreachable'));
  }
  if(keys.includes('resolver')){
   assert.equal(shellCommand('cat /etc/resolv.conf'),'');
   assert(shellCommand('dig peer.lab').includes('no resolver'));
  }
  if(order)keys.reverse();
  if(!refer)for(const k of keys){
   go('actions');go('change-'+solutions[k]);
   assert(!t.pending.includes(k));assert.equal(Object.keys(t.latest).length,0);
   if(k==='vlan'){assert.equal(patchLab.port(),16);assert(!readout('switch').includes('spare'))}
   if(t.pending.length){
    all();
    if(order)assert(!pingOK());else assert(pingOK());
    assert(t.latest.remote.value.includes('unreachable')||!t.latest.name.value.startsWith('10.'));
   }
  }
  if(!refer){
   shellCommand('dig unknown.lab');shellCommand('traceroute 10.40.0.9');
   assert(!t.latest.name&&!t.latest.remote);
   assert(shellCommand('ping peer.lab').includes('4 received'));
   assert(shellCommand('ping 10.40.0.9').includes('4 received'));
   assert(shellCommand('cat /etc/resolv.conf').includes('10.20.0.53'));
  }
  go('handover');keys.forEach(k=>go('find-'+k));go('owner-'+(refer?'network':'close'));
  work.text='Evidence in report <b>do not parse this</b>';go('send');
  assert(!incident,'Callout '+i+' '+order);assert.equal(review.callout.score,100);
  assert(review.callout.initial.length);assert.equal(review.callout.referred,refer);assert.equal(review.callout.readings.length,refer?2:3);
  assert(content.innerHTML.includes('&lt;b&gt;'));assert(!content.innerHTML.includes('<b>do not parse'));
  attempts++;click('library');
 }
 assert.equal(attempts,19);assert.equal(progress.results.length,done);assert.equal(JSON.stringify(cases),original);
 click('progress');assert(content.innerHTML.includes('Network callouts'));go('past-0');go('retry');assert.equal(work.call.index,12);click('abandon');
 // Correct first change, premature closure, stale proof, incorrect attribution, then recovery.
 callout.start(12);click('locate');confirm();go('change-vlan');assert(!work.call.changes.length);assert.equal(currentScore(),100);
 read('switch');read('addr');read('ping');read('route');read('remote');go('change-vlan');
 assert.equal(patchLab.port(),16);assert(pingOK());assert(!work.call.latest.ping);
 go('find-vlan');go('owner-close');work.text='Investigated assigned host via switch and OS';all();go('send');go('send');
 assert(incident);assert.equal(currentScore(),88);go('change-route');go('owner-close');go('send');
 assert(incident);assert.equal(currentScore(),88);read('remote');go('send');assert(incident);
 read('ping');read('name');go('send');assert(incident);assert.equal(currentScore(),76);
 go('find-gateway');go('send');assert.equal(review.callout.score,76);
 callout.start(5);click('locate');confirm();read('link');read('switch');read('ping');
 go('change-cable');go('change-cable');assert.equal(currentScore(),90);assert(!carrier());
 click('powerToggle');assert(!powerOff);click('choose:dispatch');assert(!repaired);assert.equal(currentScore(),75);
 go('owner-platform');go('find-switchDown');work.text='Port disabled by policy, peer unreachable';go('send');
 assert(incident);assert.equal(currentScore(),65);go('owner-network');go('send');
 assert.equal(review.callout.score,65);assert(review.callout.referred);
 callout.start(7);click('locate');click('hall');go('read-link');assert(!evidence.size);click('locate');
 go('change-cable');assert.equal(currentScore(),95);click('confirm:asset');click('confirm:window');go('change-cable');
 assert.equal(currentScore(),85);click('abandon');assert(!work&&!incident);
 console.log('PASS 13 network callouts, 19 clean paths, repair order, layered readings, CLI, scope, stale proof, escalation, scoring, review and retry');
}
`,ctx);
vm.runInContext(`
{
 for(const mesh of ['dimmFingers','socketSprings']){
  const strips=hardware.filter(o=>o.mesh===mesh);
  assert.equal(strips.length,16);
  assert.equal(meshes[mesh].indices.length,144*2*2*6);
  assert.equal(pack(strips)[mesh].length,16*24);
  assert(!pack(strips,false,null,true)[mesh]);
  const vertices=meshes[mesh].vertices;
  for(let i=2;i<vertices.length;i+=8)assert(Math.abs(vertices[i]*133-6.8)>1.3);
 }
 console.log('PASS 16 keyed DIMMs, 144 contacts per face, socket clearance and simplified buffers');
 // This elective work order uses the real ticket sandbox, live inventory and socket controls.
 const visible=id=>{
  assert(!drawer.hidden&&content.innerHTML.includes('data-action="'+id+'"'),'Missing '+id+' on '+page);
  click(id);
 };
 const startJob=()=>{
  click('library');assert(content.innerHTML.includes('data-action="dimmJob"'));
  click('dimmJob');assert.equal(level,'Learn');assert.equal(incident.kind,'bad');
  assert(work.dimmJob&&!work.dimmJob.drained&&!work.dimmJob.post&&!work.dimmJob.inventory);
  click('hall');step();assert.equal(scene,'hall');click('tickets');visible('locate');step(35);
  assert(where()&&active===incident.server);assert.equal(capacity(),480);assert.equal(coverTarget,0);
  click('select:'+incident.component);assert.equal(coverTarget,0);assert.equal(page,'tickets');
  click('preset:exploded');assert.equal(coverTarget,0);
  return incident.component;
 };
 const prepJob=wrong=>{
  if(wrong){
   click('dimmDrain');assert(!work.dimmJob.drained);
   click('lid');assert.equal(coverTarget,0,'live work order must block opening the lid');
  }
  visible('confirm:asset');visible('probe:log');
  if(wrong){click('confirm:window');click('confirm:esd')}
  if(wrong){click('dimmDrain');assert(!work.dimmJob.drained)}
  visible('probe:memory');assert(output.includes('480 / 512'));
  if(!wrong){visible('confirm:window');visible('confirm:esd')}
  assert(content.innerHTML.includes('data-action="dimmDrain"'));
  if(wrong){click('powerToggle');assert(!powerOff)}
  visible('dimmDrain');assert(work.dimmJob.drained);assert(readout('process').includes('drained'));
  visible('powerToggle');assert(powerOff);visible('feeds');assert(isolated);
  const preInspection=currentScore();
  visible('parts');visible('select:drive0');assert.equal(selected,'drive0');visible('tickets');
  visible('lid');step(50);assert.equal(coverTarget,1);assert.equal(currentScore(),preInspection);
  assert.equal((dimmLayout().match(/data-action="select:ram/g)||[]).length,16);
 };
 const clearJob=()=>{
  click('stop');click('abandon');assert(!incident&&!work&&!repaired);
 };
 const handover=()=>{
  click('reason:'+(firstCorrect.has(incident.kind)?0:1));
  work.text='Confirmed failed module. Replacement fitted, POST passed, 512 GiB available.';
  click('finish');
 };
 const count=progress.results.length;
 for(const first of ['post','memory','retry']){
  const wrong=first==='retry',id=startJob(),job=work.dimmJob;
  prepJob(wrong);
  if(wrong){
   const other=id==='ram0'?'ram1':'ram0';
   click('select:'+other);step(24);openEnds();click('remove');
   assert(!removed.size&&!repaired);assert(!unlocked[other]);
  }
  if(page!=='tickets')click('tickets');
  visible('select:'+id);step(28);visible('latch:0');visible('latch:1');step(14);visible('remove');step(26);
  assert(removed.has(id));
  click('hall');click('server');step(35);assert(removed.has(id)&&isolated&&work.dimmJob.drained);assert.equal(coverTarget,1);
  visible('select:'+id);visible('align:1');visible('replace');step(23);
  visible('latch:1');visible('latch:0');step(14);visible('checkSeat');assert(!assemblyBlock());
  visible('tickets');
  if(wrong){click('feeds');assert(isolated,'open lid must block AC restoration')}
  visible('lid');step(55);assert.equal(coverTarget,0);visible('feeds');
  assert(!isolated&&powerOff);visible('powerToggle');assert(booted()&&repaired&&!work.proof);
  assert.equal(capacity(),512);assert(!job.post&&!job.inventory);
  if(first!=='post')visible('diag');visible('probe:'+(wrong?'memory':first));
  assert((wrong||first==='memory')?job.inventory&&!job.post:job.post&&!job.inventory);
  if(wrong){
   handover();assert(incident,'inventory alone cannot close');
   click('probe:post');assert(job.post&&job.inventory&&work.proof);
   click('powerToggle');assert(powerOff&&!job.post&&!job.inventory&&!work.proof);
   click('powerToggle');assert(booted());click('probe:post');
   handover();assert(incident,'the previous boot cannot prove current capacity');
  }
  visible('probe:'+(first==='memory'?'post':'memory'));assert(job.inventory&&job.post&&work.proof);
  if(page!=='tickets')visible('tickets');assert(content.innerHTML.includes('data-action="finish"'));handover();
  assert(!incident&&review.status==='Resolved');assert(wrong?review.score<100:review.score===100);
  assert(review.initial.some(r=>r.key==='memory'&&r.value.includes('480 / 512')));
  assert(review.proof.includes('512 / 512')&&review.proof.includes('PASS'));
  assert(review.dimmLog.at(-1).includes('Workload restored')&&content.innerHTML.includes('DIMM service record'));
  if(first==='post'){
   const retry=review.id;visible('dimmRetry:'+retry);
   assert.equal(incident.index,retry);assert(!work.dimmJob.drained&&!work.proof);clearJob();
  }
 }
 assert.equal(progress.results.length,Math.min(count+3,300));
 // Snapshot the real pre-ticket host, then abandon the job with a module on the bench.
 const id=startJob(),previous=work.backup,host=incident.server;
 prepJob(false);click('select:'+id);step(28);openEnds();click('remove');step(26);assert(removed.has(id));
 clearJob();assert.equal(active,host);assert.equal(rackState.get(host),previous);
 assert.equal(powerOff,!!previous?.powerOff);assert.equal(isolated,!!previous?.isolated);
 assert.deepEqual([...removed],previous?.removed||[]);assert.deepEqual(unlocked,previous?.clips||{});
 assert.equal(progress.results.length,Math.min(count+3,300));
 console.log('PASS guided DIMM work order, drain and slot gates, reassembly, two verification orders, stale proof and sandbox recovery');
}
`,ctx);
vm.runInContext(`
{
 // The same evidence has equal weight regardless of order or repeat sampling.
 const scripts=[
  ['drain',['feed','load'],'facilities'],
  ['clear',['block','room'],'facilities'],
  ['pause',['degraded','io'],'storage']
 ];
 const measure=(t,keys)=>keys.map(k=>assessment.read(t,k));
 const score=(r,n)=>{
  assert(r&&Array.isArray(r.points)&&r.points.length===6);
  assert.equal(r.score,n,JSON.stringify(r.points));
  assert.equal(r.score,r.points.slice(0,5).reduce((a,b)=>a+b,0)-r.points[5]);
 };
 const initial=()=>JSON.stringify([active,powerOff,isolated,[...removed],lead,grip,bench,journal(),patchLab.data(),progress.results,progress.callouts,cases]);
 const original=initial();
 for(const [i,[action,causes,owner]] of scripts.entries()){
  const samples=[];
  for(const v of [0,1]){
   const fresh=()=>assessment.start(i,v),t=fresh(),keys=Object.keys(t.probes);
   assert.equal(t.index,i);assert.equal(t.variant,v);
   assert.equal(new Set(t.required).size,3);
   assessment.apply(t,action);
   assert.equal(t.revision,0);assert.equal(t.changes.length,0);
   for(const fake of ['constructor','__proto__','toString']){
    assert.equal(assessment.read(t,fake),'');assert.equal(assessment.apply(t,fake),'');
   }
   assert(!t.history.length&&!t.rejected.length);
   const before=measure(t,keys);
   assert(before.every(s=>typeof s==='string'&&s.length&&!s.includes('undefined')));
   samples.push(before.join('|'));
   measure(t,keys.slice().reverse());
   assessment.apply(t,action);assert.equal(t.revision,1);
   const after=measure(t,keys);
   assert.notDeepEqual(before,after,'The authorised intervention must change a reading');
   assert.equal(assessment.finish(t,[],owner),null);
   assert.equal(assessment.finish(t,causes,'constructor'),null);
   assert(!t.done);
   const result=assessment.finish(t,causes.slice().reverse(),owner);
   score(result,100);assert.deepEqual(result.points,[30,20,20,15,15,0]);
   assert(t.done&&result.summary.length&&result.owner.length);
   const immutable=JSON.stringify(t);
   assessment.read(t,keys[0]);assessment.apply(t,'swap');assessment.finish(t,causes,owner);
   assert.equal(JSON.stringify(t),immutable,'Completed evidence was mutated');
   const stale=fresh();
   measure(stale,stale.required);assessment.apply(stale,action);
   const late=assessment.finish(stale,causes,owner);
   score(late,85);assert(late.feedback.length);assert.equal(late.points[3],0);
   const partial=fresh();
   measure(partial,['log',partial.required[1],partial.required[1]]);
   assessment.apply(partial,action);
   assert.equal(partial.revision,0);
   const early=assessment.finish(partial,[causes[0],causes[0]],owner);
   score(early,35);assert.deepEqual(early.points,[10,0,10,0,15,0]);
   const noisy=fresh();
   measure(noisy,noisy.required);assessment.apply(noisy,action);
   for(let j=0;j<21;j++)assessment.read(noisy,'log');
   measure(noisy,noisy.required);
   for(let j=0;j<125;j++)assessment.read(noisy,noisy.required[0]);
   for(const rev of [0,1])for(const key of noisy.required)
    assert(noisy.history.some(r=>r.revision===rev&&r.key===key),'Repeated checks removed critical handover evidence');
   const distractor=Object.keys(noisy.findings).find(k=>!causes.includes(k));
   const guess=assessment.finish(noisy,[causes[0],distractor],owner);
   score(guess,80);assert.equal(guess.points[2],0);assert(guess.feedback.length);
   const wrong=fresh();
   measure(wrong,wrong.required);
   for(let j=0;j<3;j++)assessment.apply(wrong,'swap');
   assert.equal(wrong.revision,0);
   assessment.apply(wrong,action);
   measure(wrong,wrong.required.slice().reverse());
   const recovered=assessment.finish(wrong,causes,owner);
   score(recovered,90);assert.equal(recovered.points[5],10);
   const misroute=fresh();
   measure(misroute,keys);assessment.apply(misroute,action);measure(misroute,keys);
   const other=Object.keys(misroute.owners).find(k=>k!==owner);
   const sent=assessment.finish(misroute,causes,other);
   score(sent,85);assert.equal(sent.points[4],0);assert(sent.feedback.length);
  }
  assert.notEqual(samples[0],samples[1],'Variant changed only the label');
 }
 assert.equal(initial(),original);
 console.log('PASS six hardware variants, evidence order, stale proof, repeat penalties, owner partial credit and immutable debriefs');
 const act=id=>click('assess:'+id);
 const visible=id=>{
  assert(!drawer.hidden&&content.innerHTML.includes('data-action="assess:'+id+'"'),'Missing assessment control '+id+' on '+page);
  act(id);
 };
 const count=()=>progress.hardwareOrders?.length||0;
 const prior=count();
 click('library');visible('open');assert.equal(page,'assessment');
 visible('start-0');const trial=assessmentUI.state();assert(trial&&assessmentUI.active());
 act('probe-'+trial.required[0]);assert(trial.history.length);
 winKey('Escape');assert.notEqual(page,'assessment');
 for(const attempt of ['scenario:0','dimmJob','call:start','shift']){
  click(attempt);assert(!incident&&!shiftRun,'Concurrent work started via '+attempt);
 }
 act('open');assert.equal(page,'assessment');assert.equal(assessmentUI.state(),trial);
 assert(trial.history.length);act('abandon');assert(assessmentUI.active());
 visible('stop');visible('abandon');assert(!assessmentUI.active());assert.equal(count(),prior);
 for(const [i,[action,causes,owner]] of scripts.entries()){
  act('open');visible('start-'+i);
  const t=assessmentUI.state();
  const readAll=()=>{act('inspect');for(const k of t.required)visible('probe-'+k)};
  readAll();act('actions');visible('change-'+action);readAll();act('report');
  assert(!content.innerHTML.includes('Score breakdown'));
  act('submit');assert(assessmentUI.active());
  for(const f of causes)visible('find-'+f);
  visible('owner-'+owner);
  const notes='<b>My findings</b> & final checks';
  if(i===0)document.emit('input',{target:{id:'assessmentNotes',value:notes}});
  visible('submit');assert(!assessmentUI.active());assert(content.innerHTML.includes('Score breakdown'));
  assert.equal(progress.hardwareOrders[0].score,100);
  assert(!content.innerHTML.includes('Unsupported actions'),'Correct findings must not be reported as rejected actions');
  assert.equal(progress.hardwareOrders[0].readings.length,6);
  if(i===0){
   assert.equal(progress.hardwareOrders[0].notes,notes);
   assert(content.innerHTML.includes('&lt;b&gt;')&&!content.innerHTML.includes('<b>My findings'));
  }
  const done=count();act('submit');assert.equal(count(),done);
  act('menu');visible('past-0');visible('retry');
  const retry=assessmentUI.state();assert.equal(retry.index,i);assert.notEqual(retry.variant,t.variant);
  assert.equal(retry.history.length,0);visible('stop');visible('abandon');
 }
 assert.equal(count(),Math.min(20,prior+3));assert.equal(initial(),original);
 act('open');visible('start-2');const incomplete=assessmentUI.state();
 visible('report');visible('find-degraded');visible('owner-storage');visible('submit');
 assert(progress.hardwareOrders[0].score<100);visible('menu');visible('revisit');
 const revisit=assessmentUI.state();
 assert.equal(revisit.index,incomplete.index);assert.notEqual(revisit.variant,incomplete.variant);
 visible('stop');visible('abandon');
 click('scenario:0');assert(incident);act('open');act('start-1');
 assert(!assessmentUI.active()&&page!=='assessment');click('abandon');assert(!incident);
 console.log('PASS hardware work order controls, delayed review, escaped reflection, retries, escape, confirmed abandon and ticket isolation');
}
`,ctx);

vm.runInContext(`
{for(let i=0;i<3;i++)for(let v=0;v<2;v++){
 const t=assessment.start(i,v), id=['psu'+v,'board','drive'+(v?6:3)][i];
 const flag=x=>orderView.data(t,'high',x).shift[groupOf[id]*4+3];
 assert.equal(flag(0),i===1?-1:2);
 assessment.read(t,['power','front','array'][i]);assert.equal(flag(0),[2,0,1][i]);
 if(!i)assert.equal(orderView.data(t,'high',0).shift[groupOf['psu'+(1-v)]*4+3],0);
 if(i===1)assert.equal(flag(1),-1);
}
click('hall');click('tickets');click('assess:open');click('assess:start-1');step(4);assert.equal(scene,'server');assert.equal(page,'assessment');click('assess:probe-front');step();assert.equal($('location').textContent,assessmentUI.state().asset);assert.equal(pickHere(100,100),'');click('assess:stop');click('assess:abandon');
console.log('PASS linked hardware evidence and entry from hall');
}
`,ctx);

// A learner's route through a standard Assessment. No answer lookup, no
// direct reading of ticket internals. Choose the bay from displayed readings
// and find the rationale by its text, regardless of the order of the buttons.
vm.runInContext(String.raw`
{
 const panel=()=>content.innerHTML;
 function push(action){
  assert(!drawer.hidden&&panel().includes('data-action="'+action+'"'),'Missing '+action+' in '+panel().slice(0,320));
  click(action);
 }
 function chooseLabel(label){
  const hits=[...panel().matchAll(/<button data-action="([^"]+)"[^>]*>(.*?)<\/button>/g)].filter(m=>m[2]===label);
  assert.equal(hits.length,1,'Expected a single button labelled '+label);push(hits[0][1]);
 }
 function readPanel(key){
  push('probe:'+key);
  return panel().match(/<pre class="console"[^>]*>([^<]+)<\/pre>/)[1];
 }
 function attempt(){
  push('scenario:14');
  const asset=panel().match(/Assigned to ([AB]\d+ \/ U\d+–\d+) · Assessment/)[1];
  if(panel().includes('data-action="locate"'))push('locate');
  step(40);assert.equal($('location').textContent,asset);
  assert.doesNotMatch(panel(),/media self-test failed|Partner [1-8] readable|Fault detected/);
  push('diag');
  const disks=readPanel('disk'),bad=disks.match(/B([1-8]) Failed/g);
  assert.equal(bad?.length,1);const bay=Number(bad[0][1]),partner=bay%2?bay+1:bay-1;
  assert(disks.includes('B'+partner+' Online'));assert.match(disks,/Degraded/);
  const event=readPanel('log');
  assert(event.includes('Bay '+bay+' media self-test failed'));assert(event.includes('Partner '+partner+' readable'));
  push('tickets');
  for(const key of ['asset','window','esd'])push('confirm:'+key);
  push('parts');chooseLabel('Bay '+bay);step(26);
  push('handle');step(18);push('remove');step(26);push('orient:rails');push('replace');step(26);push('handle');step(18);
  push('tickets');push('storage');push('rebuild');assert.match(panel(),/50%/);push('rebuild');push('diag');
  const after=readPanel('disk');
  assert.equal((after.match(/Mirrored/g)||[]).length,4);assert(after.includes('B'+bay+' Online'));
  push('tickets');chooseLabel('The mirror needs a complete second copy');
  document.emit('input',{target:{id:'reportText',value:asset+' · Replaced failed bay '+bay+' after confirming partner '+partner+' online. Verified B'+bay+' Online and all four pairs Mirrored.'}});
  // Choose from the rendered entries, including an opening reading that
  // has the right device but predates the replacement.
  const refs=()=>[...panel().matchAll(/data-action="(attach:\d+)"[^>]*>Drive diagnostics · #(\d+)/g)];
  const entries=refs().sort((a,b)=>+a[2]-b[2]);assert.equal(entries.length,2);
  push('finish');assert.match(panel(),/Attach a reading/);
  push(entries[0][1]);push('finish');assert.match(panel(),/Attach a reading/);
  const proof=panel().match(/Final reading · Drive diagnostics<\/h3><pre[^>]*>[^<]+? · #(\d+)/);
  assert(proof);
  push(entries.find(r=>r[2]===proof[1])[1]);
  push('finish');assert.match(panel(),/100 \/ 100/);assert(panel().includes(asset));push('library');
  return {asset,bay};
 }
 click('library');push('difficulty:Assessment');
 const template=JSON.stringify(cases[14]),one=attempt(),two=attempt();
 assert.notEqual(one.asset,two.asset);assert.notEqual(one.bay,two.bay);
 assert.equal(JSON.stringify(cases[14]),template);
 console.log('PASS two standard Assessment repairs using visible controls and readings only, varying assignments, intact ticket template');
}
`,ctx);

// Renderer boundary checks complement the learner route. Verify actual
// per-group data supplied to the shader, independent of the panel text.
vm.runInContext(`
{
 const beginFixture=kind=>{
   click('library');click('difficulty:Assessment');click('scenario:'+cases.find(c=>c.kind===kind).index);
   click('locate');step(36);assert.equal($('status').textContent,'Assessment');
   return incident.component;
 };
 const frame=()=>getScene('high',distance).shift;
 const marker=id=>frame()[groupOf[id]*4+3];
 for(const [kind,key,prefix,count] of [['media','disk','drive',8],['supply','power','psu',2]]){
  const part=beginFixture(kind),labels=Array.from({length:count},(_,i)=>prefix+i);
  const blind=()=>assert(labels.every(id=>marker(id)===0),'Unmeasured '+kind+' must not change any lens');
  blind();click('select:'+part);assert.doesNotMatch(content.innerHTML,/Fault detected| · Failed/);
  if(kind==='media'){click('storage');assert.doesNotMatch(content.innerHTML,/ · Failed|Degraded/)}
  click('diag');click('probe:usage');blind();
  click('probe:'+key);assert.deepEqual(labels.filter(id=>marker(id)===1),[part]);
  click('abandon');assert.equal(marker(part),0,'Fault marker persisted in sandbox');
 }
 beginFixture('riser');assert.equal(benchGoal(0),0);assert(Math.abs(frame()[4*groupOf.lever_riser])<.001);
 click('probe:usage');step(18);assert.equal(benchGoal(0),0);
 click('probe:pci');step(24);assert.equal(benchGoal(0),.22);assert(frame()[4*groupOf.lever_riser]<-.2);
 click('abandon');
 const dimm=beginFixture('loose'),n=+dimm.slice(3);
 click('select:'+dimm);assert.doesNotMatch(content.innerHTML,/Fault detected/);
 assert.equal(unlocked[dimm],2);assert.equal(latchPose[n*2+1],1);
 assert.equal(latchPose.reduce((sum,v)=>sum+v,0),1);
 assert(frame()[4*(clipStart+n*2+1)]>.6);
 click('abandon');
 const fan=beginFixture('rotor');
 click('probe:thermal');assert(output.includes('Fan '+(1+Number(fan.slice(3)))+'   0 RPM'));
 click('preset:fan');step(24);
 assert.equal(renderCapture.stalledFan,groupOf[fan]);const phase=renderCapture.spin;
 step(3);assert.notEqual(renderCapture.spin,phase,'Healthy fans stalled with failed neighbour');
 click('abandon');click('preset:fan');step(24);assert.equal(renderCapture.stalledFan,-1);
 click('reset');
 console.log('PASS Assessment lens and lever gating, loose DIMM clip and stalled fan isolation');
}
`,ctx);

// An attached fault must not mask a second fault just because their records
// arrived in the opposite order.
vm.runInContext(`
{
 const open=k=>{click('scenario:'+cases.find(c=>c.kind===k).index);click('locate')};
 click('difficulty:Assessment');
 open('media');click('difficulty:Learn');assert.equal(level,'Assessment');
 assert(!/Degraded|Failed/.test(storagePanel()));
 for(let i=0;i<8;i++){
  const id='drive'+i;
  assert(!/Online|Failed/.test(handlePanel(id)));
  assert.equal(releaseBlock(id),'Record drive diagnostics before opening a carrier.');
  assert(readings(id).some(([k,v])=>k==='Logical disk'&&v==='/dev/vd'+(i>>1)));
 }
 assert(!shellCommand('lsblk').includes('Failed'));assert(!evidence.has('disk'));
 const report=shellCommand('hlraid show');
 assert.equal(report,sample('disk'));assert(report.includes('Failed'));assert(/Degraded/.test(storagePanel()));
 for(let i=0;i<4;i++){
  assert(report.includes('/dev/vd'+i));assert(shellCommand('df -h').includes('/dev/vd'+i));
  assert(storagePanel().includes('/dev/vd'+i));
 }
 click('abandon');
 open('supply');assert(!powerBalance().includes('Redundancy lost'));
 assert.equal(leadIssue('psu0'),leadIssue('psu1'));
 shellCommand('ipmitool dcmi power reading');assert(powerBalance().includes('Redundancy lost'));click('abandon');
 for(const k of ['bad','trend','corrected']){
  open(k);const msg=shellCommand('dmesg');
  assert(msg.includes(byName(incident.component)));assert(msg.includes(k==='bad'?'(UE)':'(CE)'));
  assert.equal(msg,sample('kernel'));click('abandon');
 }
 for(const k of ['block','room']){
  open(k);assert(shellCommand('sensors').includes('Nearby rack '+(k==='room'?34:22)+' °C'));click('abandon');
 }
 for(let i=7;i<=12;i++){
  callout.start(i);click('locate');
  const snapshot=()=>['link','addr','switch','arp','ping','route','remote','name'].map(k=>readout(k));
  const before=snapshot();work.call.pending.reverse();assert.deepEqual(snapshot(),before);
  assert(!pingOK());assert(!shellCommand('dig unknown.lab').includes('NXDOMAIN'));
  if(i===11){
    for(const k of ['asset','window','esd'])click('confirm:'+k);
    assert(shellCommand('dig peer.lab').includes('no resolver'));
    click('call:change-dns');
    assert(shellCommand('dig peer.lab').includes('timed out'));assert(shellCommand('cat /etc/resolv.conf').includes('10.20.0.53'));
    assert.equal(patchLab.vlan(patchLab.port()),30);
    ['addr','switch','ping'].forEach(k=>sample(k));click('call:change-vlan');
    assert.equal(patchLab.port(),16);assert.equal(patchLab.vlan(16),20);
    assert(shellCommand('dig peer.lab').includes('NOERROR'));assert.equal(shellCommand('dig unknown.lab'),'NXDOMAIN');
  }
  click('abandon');
 }
 console.log('PASS cross-checks for hidden drive and power details, array mapping, ECC slot, neighbouring rack and all six reordered callout pairs');
}
`,ctx);

// Release checks. These inspect simulated data and scene buffers, not pixels.
vm.runInContext(`
{
 const open=k=>{click('scenario:'+cases.find(c=>c.kind===k).index);click('locate');step(36)};
 const prep=()=>['asset','window','esd'].forEach(k=>click('confirm:'+k));
 const flush=()=>shellCommand('ip neigh flush dev eno1');
 const replies=ip=>assert(shellCommand('ping -c 4 '+ip).includes('4 received'),ip);
 click('difficulty:Assessment');
 open('gateway');prep();flush();replies('10.20.0.1');
 assert.equal(journal().samples[0].key,'gatewayIP');
 assert(shellCommand('ip neigh').includes('10.20.0.1 '));
 assert(!evidence.has('ping')&&!evidence.has('remote'));
 shellCommand('ip route');replies('10.20.0.15');click('choose:route');
 assert(!repaired,'Gateway echo cannot stand in for remote evidence');
 assert(shellCommand('ping 10.40.0.9').includes('unreachable'));click('choose:route');assert(repaired);
 replies('10.20.0.1');assert(!work.proof);
 assert(shellCommand('traceroute 10.40.0.9').includes('2  10.40.0.9'));assert(!work.proof);
 replies('10.40.0.9');assert(work.proof);click('abandon');
 open('resolver');prep();flush();replies('10.20.0.53');
 assert.equal(journal().samples[0].key,'dnsIP');
 assert(shellCommand('ip neigh').includes('10.20.0.53 '));flush();
 assert(!shellCommand('ip neigh').includes('10.20.0.53 '));
 assert(!evidence.has('name')&&!evidence.has('ping'));
 replies('10.20.0.15');click('choose:dns');assert(!repaired);
 assert(shellCommand('dig peer.lab').includes('no resolver'));click('choose:dns');assert(repaired);
 replies('10.20.0.53');assert(!work.proof);shellCommand('dig peer.lab');assert(work.proof);click('abandon');
 open('mask');flush();
 const trace=shellCommand('traceroute 10.20.0.53');
 assert(trace.includes('1  10.20.0.1')&&trace.includes('2  10.20.0.53'));
 assert(shellCommand('ip neigh').includes('10.20.0.1 ')&&!evidence.has('dnsIP'));flush();
 assert(shellCommand('ping 10.20.0.15').includes('Broadcast'));
 replies('10.20.0.53');
 const nextHop=shellCommand('ip neigh');
 assert(nextHop.includes('10.20.0.1 ')&&!nextHop.includes('10.20.0.53 ')&&!nextHop.includes('10.20.0.15 '));
 replies('10.20.0.1');replies('10.40.0.9');click('abandon');
 open('vlan');
 for(const ip of ['10.20.0.1','10.20.0.53','10.20.0.15','10.40.0.9'])
   assert(shellCommand('ping '+ip).includes('100% loss'));
 click('abandon');
 callout.start(4);click('locate');
 for(const ip of ['10.20.0.1','10.20.0.53'])shellCommand('ping '+ip);
 const latest=work.call.latest;assert(!latest.name&&!latest.ping&&!latest.remote);click('abandon');
 console.log('PASS direct probes, next-hop cache, VLAN loss and rejection of substitute evidence before and after repair');

 const marker=i=>getScene('high',distance).shift[4*groupOf['drive'+i]+3];
 const mediaLabel=i=>Object.fromEntries(readings('drive'+i)).Media;
 for(let i=0;i<8;i++){
   const pins=hardware.filter(o=>o.id==='drive'+i&&o.p[2]<239&&o.c[0]===223/255);
   assert.equal(pins.filter(o=>o.p[1]<40).length,28);
   assert.equal(pins.filter(o=>o.p[1]>42).length,44);
   assert(pins.every(o=>Math.abs(o.p[1]-41)>1));
   assert.equal(new Set(pins.map(o=>o.s[2])).size,2);
 }
 for(const [kind,bays,code] of [['wear',[1],1.25],['plane',[4,5,6,7],2],['path',[0,2],2],['controller',[0,1,2,3,4,5,6,7],2]]){
   open(kind);
   for(let i=0;i<8;i++){assert.equal(marker(i),0);assert.equal(mediaLabel(i),'Not measured')}
   click('probe:disk');
   for(let i=0;i<8;i++){
     assert.equal(marker(i),bays.includes(i)?code:0,kind+' bay '+(i+1));
     assert.equal(mediaLabel(i),health(i));
   }
   click('abandon');
 }
 open('media');prep();const id=incident.component,i=Number(id.slice(5));
 assert.equal(marker(i),0);click('probe:disk');click('probe:log');assert.equal(marker(i),1);
 click('select:drive'+(i^1));click('handle');assert(!grip);
 click('select:'+id);click('handle');step(18);click('remove');step(26);assert.equal(marker(i),2);
 click('orient:rails');click('replace');step(26);assert.equal(marker(i),2);
 click('handle');step(17);assert.equal(marker(i),1.5);
 click('rebuild');assert.equal(marker(i),1.5);assert.equal(mediaLabel(i),'Copy '+rebuild+'%');
 shellCommand('hlraid show');assert(!work.proof);
 click('rebuild');assert.equal(marker(i),0);assert.equal(mediaLabel(i),'Online');
 shellCommand('hlraid show');assert(work.proof);click('abandon');
 console.log('PASS all eight keyed connectors, hidden and measured drive states, wrong bay, latch, rebuilding and verification');
}
`,ctx);
