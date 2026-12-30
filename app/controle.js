// Ambiente sonoro gerado localmente. Ruído filtrado, impacto de aço e deslocamento de ar.
let ctx=null,mute=true,mixBus
function noise(a,b,d,vol,delay=0){
 if(!ctx||mute)return
 let start=ctx.currentTime+delay,src=ctx.createBufferSource(),flt=ctx.createBiquadFilter(),amp=ctx.createGain()
 src.buffer=ctx.rush;src.loop=true;flt.type='bandpass';flt.frequency.setValueAtTime(a,start);flt.frequency.exponentialRampToValueAtTime(b,start+d);flt.Q.value=.91
 amp.gain.setValueAtTime(.0001,start);amp.gain.linearRampToValueAtTime(vol,start+d*.17);amp.gain.exponentialRampToValueAtTime(.0001,start+d)
 src.connect(flt).connect(amp).connect(mixBus);src.start(start);src.stop(start+d+.04)
}
function steel(){noise(340,62,.57,.98);noise(5900,1100,.25,.135,.04);noise(4900,740,.94,.123,.17)}
function sound(){
 if(!ctx){
  ctx=new AudioContext()
  mixBus=ctx.createGain();mixBus.gain.value=0;mixBus.connect(ctx.destination)
  const data=ctx.rush=ctx.createBuffer(1,ctx.sampleRate*6,ctx.sampleRate),a=data.getChannelData(0)
  for(let n=0;n<a.length;n++)a[n]=Math.random()*2-1
  let air=ctx.createBufferSource();air.buffer=data;air.loop=true
  let low=ctx.createBiquadFilter();low.frequency.value=203;low.Q.value=.6;let v=ctx.createGain();v.gain.value=.28
  air.connect(low).connect(v).connect(mixBus);air.start()
 }
 mute=!mute;ctx.resume();mixBus.gain.setTargetAtTime(mute?0:.6,ctx.currentTime,.045)
 soundIcon();if(!mute)steel()
}
function soundIcon(){
 $('audio').innerHTML=svg('M4 12H10L18 5V27L10 20H4Z'+(mute?'M23 12L30 20M30 12L23 20':'M22 11Q27 16 22 21M26 7Q34 16 26 25'))
 $('audio').title=mute?'Ativar som':'Silenciar';$('audio').setAttribute('aria-label',$('audio').title)
}
soundIcon();$('audio').onclick=sound
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$('full').title='Use F11 no navegador'}}
const loader=new GLTFLoader(),actors=[],buttons=[],lights=[],targets=[],parts=['Elmo','Peitoral','Manoplas','Calças','Botas']
let mode='hall',selected=2,time=0,heroZ=0,hot=-1,focus=0,seqStart=-99,action=-1,entry=0,change=-99,previous=2,rot=0,spin=false,swivel=false,waitExit=false,zoom=0,zoomGoal=0,ready=false,aim=0,clapTick=-1,stepTick=-1,lastD=-9,switchFromHall=true,mouse=[-1,-1]
const glyphs=[
'M6 27L4 12L11 4L16 2L21 4L28 12L26 27L21 24L20 16L25 13L17 14L16 28L15 14L7 13L12 16L11 24ZM16 4V12M6 9L2 5L4 15M26 9L30 5L28 15',
marks[6],
'M13 29L5 19L3 13L6 12L10 15L7 5L10 4L14 12L13 3L16 2L18 12L20 4L23 5L22 14L26 8L29 11L25 23L22 30ZM11 22L25 20M10 18L25 16',
'M6 4H26V17L28 28H20L16 13L12 28H4L6 17ZM6 9H26M9 20L12 13M20 13L23 20',
'M7 4H21L20 17L29 24V28H6V22L9 17ZM10 18L20 16M6 24H26M8 10H20M12 4V12',marks[5],marks[2],marks[7]]
function crest(){
 let crown=svg('M16 1L19 10L30 5L25 20L16 30L7 20L2 5L13 10ZM16 6L23 16L16 25L9 16ZM1 17H30M16 1V31M9 4L16 10L23 4')
 $('crown').innerHTML=crown;$('seal').innerHTML=svg('M16 1L21 11L30 16L21 21L16 31L11 21L2 16L11 11ZM16 7L21 16L16 25L11 16ZM3 16H29M16 1V31M8 8L24 24M8 24L24 8')
}
function describe(n){
 let d=specs[n];$('hero').textContent=d.name;$('role').textContent=d.title+'　·　Nv. '+d.level
 let rows=['Elmo','Peitoral','Manoplas','Calças','Botas'].map(s=>s+' '+['do Abismo','de Auréon','da Ordem','do Exílio','do Sol','da Vigília','de Cinzas'][n])
 rows.push(d.list[0],['Garras Infernais','Égide Celeste','Escudo da Ordem','Presa Esquerda','Escudo Solar','Égide da Vigília','Escudo de Cinzas'][n],d.list[2])
 let kit=$('kit');kit.replaceChildren()
 rows.forEach((name,i)=>{
  let b=document.createElement('button')
  b.className='gear';b.innerHTML='<span class="icon"><span class="relic" style="background-position:'+100*i/7+'% '+100*n/6+'%"></span></span><span>'+name+'</span>' 
  b.onclick=()=>play(i);kit.append(b)
 })
}
function state(s){
 mode=s;document.body.dataset.mode=mode
 $('panel').inert=$('helper').inert=s!=='focus'
 $('party').inert=s!=='hall'
}
function highlight(n){
 hot=n;buttons.forEach((b,j)=>b.classList.toggle('active',j===n))
}
function startPose(){rot=0;spin=swivel=false;zoom=zoomGoal=0;action=-1;seqStart=-99}
function select(n){
 if(!ready||mode==='gate'||mode==='end'||n<0||n>=7)return
 if(mode==='focus'&&selected===n)return
 waitExit=false
 switchFromHall=mode==='hall'
 let other=actors[n].path.slot
 previous=selected
 selected=n;change=time;startPose();highlight(-1)
 if(switchFromHall){
  let left=order.filter(j=>j!==n)
  left.forEach((j,slot)=>send(actors[j],slot,time+.046*(slot%3),2.14,(slot<3?-.125:.125)))
 }else{
  send(actors[previous],other,time,1.89,roles[other].x>0?-.361:.356)
 }
 send(actors[n],-1,time,switchFromHall?1.712:1.946,switchFromHall?0:roles[other].x>0?.331:-.339)
 state('focus');describe(n);steel()
}
function next(s){
 if(mode==='hall')return highlight(order[hot<0?3:(order.indexOf(hot)+s+7)%7])
 if(mode==='focus')select(order[(order.indexOf(selected)+s+7)%7])
}
function play(n){
 if(mode!=='focus')return
 seqStart=time;action=n;swivel=spin=false;zoomGoal=0
 if(n===7)noise(190,1100,1.12,.563);else steel()
}
function back(){
 if(mode==='hall')return
 let battle=mode==='end'||mode==='gate';state('hall');highlight(-1);startPose()
 for(let h of actors)send(h,-2,time,battle?.001:1.843)
 if(battle)focus=0
 heroZ=0;change=time;waitExit=false;steel()
}
function enter(){
 if(mode!=='focus')return
 if(time-change<2.255){waitExit=true;return}
 waitExit=false;entry=time;lastD=-1;stepTick=clapTick=-1;spin=swivel=false;zoomGoal=0;action=-1;seqStart=-99
 state('gate');steel();noise(122,714,2.11,.644,.25);noise(280,43,3.22,.87,.62)
}
function resize(){
 let x=innerWidth,y=innerHeight
 r.setPixelRatio(Math.min(devicePixelRatio||1,1.6,Math.max(.68,2048/x)));r.setSize(x,y,false)
 cam.aspect=x/y;cam.updateProjectionMatrix()
}
function interact(){
 crest()
 for(let i=0;i<7;i++){
  const d=specs[i],b=document.createElement('button')
  b.className='person';b.style.left='calc(50% + '+(order.indexOf(i)-3)+' * min(12.247vw, 21.77vh))'
  b.innerHTML='<span class="sigil">'+svg(marks[i])+'</span><h3>'+d.name+'</h3><small>'+d.title+'</small>'
  b.onpointerenter=()=>{if(mode==='hall')highlight(i)};b.onpointerleave=()=>{if(hot===i)highlight(-1)}
  b.onfocus=()=>highlight(i);b.onclick=()=>select(i);buttons.push(b)
 }
 order.forEach(i=>$('party').append(buttons[i]))
 $('prev').onclick=()=>next(-1);$('next').onclick=()=>next(1);$('back').onclick=$('reset').onclick=back
 $('connect').onclick=enter;$('replay').onclick=()=>play(8)
 $('spin').onclick=()=>{if(swivel){swivel=false;spin=false}else{play(-1);swivel=true}}
 window.addEventListener('keydown',e=>{
  if(e.key==='Escape')back()
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();document.activeElement.blur();next(e.key==='ArrowLeft'?-1:1)}
  if('1234567'.includes(e.key)&&e.key.length===1)select(order[Number(e.key)-1])
  if(e.key==='Enter'&&!e.repeat){
   if(document.activeElement?.matches('button:focus-visible'))return
   e.preventDefault();if(mode==='hall')select(hot<0?2:hot);else if(mode==='focus')enter();else if(mode==='end')back()
  }
 })
 const cv=$('scene')
 cv.onpointermove=e=>{
  if(mode!=='focus'||e.pointerType==='touch')return
  mouse=[e.clientX,e.clientY]
  let n=pickAt(...mouse)
  cv.style.cursor=n===selected?'grab':n>=0?'pointer':'default'
  if(time-change>1.3&&time-seqStart>2.15)spin=n===selected
 }
 cv.onpointerleave=()=>{spin=false;mouse=[-1,-1]}
 cv.onclick=e=>{
  if(mode!=='focus')return
  let n=pickAt(e.clientX,e.clientY)
  if(n>=0&&n!==selected)select(n);else if(n===selected&&matchMedia('(pointer:coarse)').matches)$('spin').click()
 }
 cv.onwheel=e=>{if(mode==='focus'){e.preventDefault();zoomGoal=Math.min(.41,Math.max(-.13,zoomGoal-e.deltaY*.00076))}}
 window.addEventListener('resize',resize)
}
function pickAt(x,y){
 let near=Infinity,index=-1
 for(let o of targets){
  let r=Math.abs(x-o.x)/o.w
  if(y>o.y-o.h*.60&&y<o.y+o.h*.58&&r<1&&r<near){near=r;index=o.i}
 }
 return index
}
function sceneCamera(t,F,G,D,inspect){
 let wide=cam.aspect,up=wide<1.41?1.41/wide:1
 let zoomIn=F*(1-G)*Math.max(0,inspect),zNear=2.825*(1-zoomIn-zoom)*Math.max(1,1.72/wide)
 let far=6.163*Math.max(1,1.735/wide)
 let track=S(2.65,7.06,D)
 let z=lerp(lerp(far,zNear,F),4.253-3.93*track,G)
 let y=lerp(lerp( .759,.699+inspect*.24,F),.953-.237*track,G)
 let cx=.346*(wide/1.778)*F*(1-G)*(1-zoom-zoomIn)*Math.max(1,1.72/wide)+G*(-.293+1.264*track)
 cam.position.set(cx+.009*sin(.566*t),y+.003*sin(1.61*t),z)
 cam.fov=2*Math.atan(lerp(.249,.28,F)*Math.max(1,.789/wide))*180/pi
 let cy=lerp(lerp(.499,.584+.248*zoom+aim,F),.616+track*.171,G)
 cam.lookAt(cx+.323*G*(1-track),cy,lerp(0,heroZ-.433,G))
 cam.updateProjectionMatrix();cam.updateMatrixWorld()
}
function frame(t){
 const dt=Math.max(0,t-time);time=t
 if(waitExit&&mode==='focus'&&t-change>=2.26)enter()
 const stage=mode==='gate'||mode==='end',D=stage?t-entry:-8
 let G=S(0,1.59,D),q=t-change,ui=1-S(0,.33,D)
 if(mode==='focus'||stage)focus=sat(focus+dt*.549)
 else focus=sat(focus-dt*.641)
 let f=smooth(focus),sw=mode==='focus'&&!switchFromHall?rise(0,.71,.9,1.98,q):0
 let age=t-seqStart
 if(D>=7.23&&mode==='gate'){
  state('end');$('who').textContent=specs[selected].name+'   ·   Travessia concluída'
 }
 let gateTime=D<1.85?D:lerp(1.85,4.59,(D-1.85)/5.39)
 gateFX(t,mode==='end'?6:gateTime,G)
 if(mode==='end'){opening.visible=reflect.visible=false;gateLight.intensity=.12}
 // Velocidade de caminhada constante entre a aceleração e a frenagem
 const u=sat((D-1.649)/5.48),ramp=.102
 heroZ=-4.86*(u<ramp?u*u/(2*ramp):u>1-ramp?1-ramp-(1-u)**2/(2*ramp):u-ramp/2)/(1-ramp)
 let shift=mode==='focus'?f:0
 css('list',(1-S(.024,.44,f))*ui);css('view',S(.43,.98,f)*ui);css('ui',ui)
 if(shift>0&&age>2.247&&(spin||swivel)){
  rot+=Math.min(.106,dt)*1.06
  if(swivel&&rot>=TAU){swivel=false;rot=0}
 }else rot=smoothTurn(rot,0,1-Math.exp(-dt*5.87))%TAU
 let actMask=(1-G)*rise(.02,.684,action===8?2.87:1.387,action===8?3.627:2.363,age)
 let inspect=([.407,.27,.185,.14,.181,-.051,.119,-.136,.22][action]||0)*actMask
 aim=([.214,.119,.038,-.221,-.293,.012,.043,.039,.146][action]||0)*actMask
 zoom=lerp(zoom,zoomGoal,1-Math.exp(-6*dt))
 sceneCamera(t,f*(1-.56*sw),G,D,inspect)
 targets.length=0
 for(let h of actors){
  let m=moveActor(h,t,D)
  let chosen=h.i===selected,F=m.main*(1-G)
  let emphasis=chosen&&mode==='focus'&&action===7?TAU*S(.199,2.62,age):0
  if(chosen)h.base.rotation.y+=F*(rot+emphasis)
  let hover=+(mode==='hall'&&hot===h.i);h.heat=lerp(h.heat||0,hover,1-Math.exp(-dt*7))
  let amp=equipMotion(h,t,F,chosen?action:-1,age,D,h.heat)
  if(chosen){
   key.color.copy(C(0xffe4c9));key.position.set(-.539,.974,.677);key.intensity=F*(.286+.068*actMask)
   trail(t,h.hands[-1].held,h.length,h.d.color,amp)
  }
  let a=h.base.position.clone().add(V(0,.484,0)).project(cam),b=h.base.position.clone().add(V(0,.944,0)).project(cam)
  let hh=Math.abs(a.y-b.y)*innerHeight
  targets.push({i:h.i,x:(a.x+1)*innerWidth*.5,y:(1-a.y)*innerHeight*.5,h:hh,w:hh*(chosen?.328:.231)})
 }
 for(let j=0;j<8;j++)$('kit').children[j].classList.toggle('on',j===action&&age<2.23)
 if(action===8&&age>=1.55&&age-dt<1.55)steel()
 if(D>.53&&D<7){
  let beat=Math.floor(D*2.76)
  if(beat!==clapTick){clapTick=beat;for(let a=0;a<5;a++)noise(1286+281*a,425,.112,.145,a*.027)}
  let step=Math.floor(-heroZ/.331)
  if(step>0&&step!==stepTick){stepTick=step;noise(164,46,.289,.93);noise(2800,390,.131,.11)}
  if(lastD<6.021&&D>=6.021){noise(178,1711,.87,.64);noise(160,42,1.46,1.26,.18)}
 }
 lastD=D
 updateWorld(t,D);motes(wind,t,.762)
 espacoDasAsas()
 r.render(sc,cam)
}
async function assets(){
 let files={
  body:'@@templario.glb@@',rock_moss_set_01:'@@rock_moss_set_01.glb@@',rock_07:'@@rock_07.glb@@',stone_fire_pit:'@@stone_fire_pit.glb@@',large_castle_door:'@@large_castle_door.glb@@',antique_estoc:'@@antique_estoc.glb@@',ornate_medieval_mace:'@@ornate_medieval_mace.glb@@'
 }
 await Promise.all(Object.keys(files).map(async id=>{
  let gl=await loader.parseAsync(bytes(files[id]),'')
  props[id]=id==='body'?gl:gl.scene
 }))
}
async function start(){
 await Promise.all([assets(),document.fonts.ready])
 createWorld()
 for(let i=0;i<7;i++){let h=createHero(props.body,i);actors.push(h);send(h,-2,-1,0)}
 resize();interact();describe(selected);state('hall');ready=true;frame(0)
 $('loading').style.opacity=0
 if(qa){
  window.test={frame,get t(){return time},get mode(){return mode},get n(){return selected},get spin(){return rot},get action(){return action},get targets(){return targets},get data(){return actors.map(h=>[h.path.slot,h.now.clap,h.base.visible])},get stats(){return [r.info.render.calls,r.info.render.triangles]},actors,sc,r,cam,props}
 }else{
  let last=0
  function animate(now){
   let dt=last?Math.min(.109,(now-last)*.001):0;last=now
   if(!document.hidden)frame(time+dt)
   requestAnimationFrame(animate)
  }
  requestAnimationFrame(animate)
 }
}
await start()
})().catch(e=>{console.error(e);document.getElementById('info').textContent='Falha ao iniciar. Abra o HTML no Chrome ou Edge com WebGL ativo.'})
