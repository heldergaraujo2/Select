// Sete vagas, com seis tarefas no acampamento e um ponto de apresentação.
// Distâncias em unidades de personagem. O revestimento das asas recolhe antes da troca.
const order=[0,5,1,2,3,6,4]
const roles=[
 {x:-1.361,z:-1.971,y:.894,yaw:.72,sit:1},
 {x:-1.331,z:-1.215,y:0,yaw:.64,lean:1},
 {x:-.866,z:-1.813,y:0,yaw:.49,clap:1},
 {x:.592,z:-1.742,y:.278,yaw:-.46,sit:1},
 {x:1.069,z:-2.698,y:0,yaw:-.53,arm:1},
 {x:1.189,z:-1.312,y:.268,yaw:-.74,sit:1,clean:1}
]
const normal={x:0,z:0,y:.067,yaw:0,main:1}
const numeric=['x','z','y','yaw','main','sit','lean','clean','clap','arm','behind']
function hallSlot(n){let q=order.indexOf(n)-3;return {x:q*.671,yaw:-q*.052,z:.48-.019*q*q,y:0}}
function stairs(x,z){let d=Math.hypot(x,z);return .022*(1-S(.844,.901,d))+.022*(1-S(.794,.845,d))+.023*(1-S(.72,.798,d))}
const smoothTurn=(from,to,f)=>from+Math.atan2(sin(to-from),cos(to-from))*f
function send(h,slot,t,duration,bend=0){
 let end=slot===-2?hallSlot(h.i):slot===-1?normal:{...roles[slot],behind:1}
 let start=h.now||{...end},length=Math.hypot(end.x-start.x,end.z-start.z)
 h.path={start,end,t,duration:duration||.001,bend,length,slot}
 if(slot===5&&!h.cleaner){
  h.cleaner=props.antique_estoc.clone(true);h.rig.add(h.cleaner)
  h.cleaner.scale.setScalar(.414);h.cleaner.rotation.set(0,-.047,-1.452)
  let clothGeo=new T.PlaneGeometry(.076,.186,12,19)
  let v=clothGeo.attributes.position
  for(let j=0;j<v.count;j++){
   let x=v.getX(j),z=clothGeo.attributes.uv.getY(j)
   v.setXYZ(j,x,.034-.113*Math.abs(z-.52)*2+.008*sin(x*93),.04*Math.tanh(11*(z-.49))+.007*sin(x*280+1.3*z))
  }
  clothGeo.computeVertexNormals()
  h.wipe=mesh(h.rig,clothGeo,new T.MeshStandardMaterial({color:0xaa9069,roughness:1,side:T.DoubleSide}))
 }
}
function moveActor(h,t,D){
 let p=h.path,{start:l,end:n,bend}=p,b=(t-p.t)/p.duration,a=S(.025,.963,b)
 let now={};for(let k of numeric){
  let f=k==='sit'||k==='lean'||k==='clap'||k==='clean'||k==='arm'||k==='y'? ((n[k]||0)>(l[k]||0)?S(.682,1,b):S(0,.32,b)):a
  now[k]=lerp(l[k]||0,n[k]||0,f)
 }
 let step=rise(.004,.18,.765,.985,b)*(p.length>.16?1:0)
 now.x+=bend*sin(pi*a)
 let heading=Math.atan2(n.x-l.x+pi*bend*cos(a),n.z-l.z)
 let yaw=smoothTurn(l.yaw||0,n.yaw||0,a)
 if(p.length>.25)yaw=smoothTurn(yaw,heading,rise(0,.208,.702,.997,b))
 now.walk=step
 now.phase=p.length*a*TAU/.616
 let y=stairs(now.x,now.z)
 if(now.sit) y=now.y-.515*h.d.h*now.sit
 let applause=S(.27+.045*h.i,1.72+.039*h.i,D)
 if(D>=0&&now.behind>.5){
   let lift=applause
   if(now.sit){
    let perched=now.x<0
    if(perched)lift=0
    else {now.z+=lift*(now.clean?.294:-1.281);now.x+=lift*(now.clean?.716:-1.005);y=lerp(y,0,lift)}
   }
   now.sit*=1-lift;now.clean*=1-lift;now.arm*=1-lift;now.lean*=1-lift
   now.clap=lerp(now.clap,1,applause)
   if(p.slot===4)now.x+=.604*lift
   if(p.slot===1)now.x-=.241*lift
   if(p.slot===2)now.z+=.399*lift
   let look=Math.atan2(1.056*S(1.503,3.86,-heroZ)-now.x,Math.max(-.66,heroZ-now.z))
   yaw=smoothTurn(yaw,look,S(.72,6.37,D)*.88)
 }
 if(D>=0&&h.i===selected){
  now.x=1.056*S(1.503,3.86,-heroZ);now.z=heroZ;y=stairs(0,heroZ)
  yaw=pi*S(.24,1.95,D)-.51*rise(.777,1.96,2.53,3.752,-heroZ)
  now.phase=-heroZ*TAU/.662
  now.walk=rise(1.6,2.24,6.78,7.25,D)
 }
 h.now={...now,yaw};h.base.position.set(now.x,y,now.z);h.base.rotation.y=yaw
 h.base.scale.setScalar(h.d.h)
 h.base.visible=h.floor.visible=!(D>7.15&&h.i===selected)
 return now
}
// Cinemática inversa de dois segmentos. O polo estabiliza o cotovelo na troca de poses.
function aimHand(h,s,goal,blend){
 if(blend<=.0001)return
 let k=s<0?'_r':'_l',arm=h.bones['upperarm'+k],elbow=h.bones['lowerarm'+k]
 const shoulder=V(s*.106,.244,.045),delta=goal.clone().sub(shoulder)
 let axis=delta.clone().normalize(),r=Math.min(.276,Math.max(.043,delta.length()))
 let pole=V(.94*s,-.974,-.38);pole.addScaledVector(axis,-pole.dot(axis)).normalize()
 let along=(.1313**2-.152**2+r*r)/(2*r)
 let fore=axis.clone().multiplyScalar(along).addScaledVector(pole,Math.sqrt(Math.max(.0001,.1313**2-along**2)))
 const upper=Q().setFromUnitVectors(V(s*.043,-.124,-.006).normalize(),fore.clone().normalize())
 const lower=Q().setFromUnitVectors(V(s*.022,-.149,.015).normalize(),axis.multiplyScalar(r).sub(fore).normalize()).premultiply(upper.clone().invert())
 for(let [bone,q] of [[arm,upper],[elbow,lower]])bone.b.quaternion.slerp(bone.base.clone().multiply(bone.inv).multiply(q).multiply(bone.w),blend)
}
function equipMotion(h,t,F,kind,age,D,hover){
 const {i,pose,d}=h,m=h.now,k=t+i*1.284,j=sin(2.1*k),event=D>=0,walk=m.walk,p=m.phase,sit=m.sit,clap=m.clap,lean=m.lean,adj=m.arm,clean=m.clean
 const active=event?0:F,weight=rise(0,.535,1.414,2.242,age)*active,peak=rise(.35,.8,.903,1.49,age)*active
 let show=n=>kind===n?weight:0
 let head=show(0),chest=show(1),glove=show(2),pants=show(3),boots=show(4),weapon=show(5),shield=show(6),wings=show(7),salute=kind===8?rise(.18,.58,2.87,3.45,age)*active:0
 let slash=kind===5?rise(.754,1.255,1.375,1.946,age)*active:0,guard=glove+.38*shield
 let turn=event?S(.24,1.95,D):0, pivot=event&&selected===i?sin(turn*TAU):0
 h.mix.setTime(k)
 const look=(m.behind>.02?Math.atan2(-m.x,heroZ-m.z)-m.yaw:0)
 let breath=sin(k*1.81)
 h.rig.position.y=.499+walk*(.012*Math.cos(2*p)-.015)-.016*boots-.026*pants-.011*slash+.0024*breath
 h.rig.position.z=.006+.01*weapon-.012*lean
 pose('spine_01',.021*breath+.078*walk+.114*sit-.18*lean+.126*clean+.041*weapon,.058*walk*sin(p)-.133*slash,.123*lean+.035*boots)
 pose('spine_02',-.043*chest+.074*adj,.041*sin(k)+.165*weapon-.193*slash-.129*shield,-.024*weapon)
 pose('spine_03',.012*j,-.036*sin(k)+.232*shield-.087*glove,.03*lean)
 pose('neck_01',.047*adj-.037*clap,0,0)
 pose('head',.022+.032*sin(k*.956)+.13*head-.14*weapon+.193*clean+.12*adj-.062*clap,
  .095*sin(k*.86)+m.behind*Math.min(.79,Math.max(-.79,look))+.71*sin(age*3.35)*head-.19*weapon,.044*sin(k))
 let clapt=sin(t*(12.35+.147*i)+i)*.5+.5,stain=sin(t*3.29+h.i)
 for(let {data,key,rest} of h.salute)if(/^(clavicle|thumb|index|middle|pinky|ring)/.test(key))data.b.quaternion.copy(rest)
 for(let s of [-1,1]){
  let side=s<0?'_r':'_l',rh=s<0,swing=s*sin(p),bend=s*Math.cos(p)
  let lift=Math.max(0,s*pivot)**2
  let raise=rh?weapon*(i===1?.71:.89):shield*.94+(i===3?.72:0)*weapon
  let upper=-.109-.026*breath-.094*F-.31*raise-.13*wings+.28*walk*swing
  let lower=-.227-.02*j-.103*F-.649*raise-.129*wings-.16*walk
  let spread=.082+.093*F+.126*raise+.197*wings+.048*hover
  if(i===3)spread+=.034-.21*weapon+.185*slash
  pose('upperarm'+side,upper,.033*j,s*spread)
  pose('lowerarm'+side,lower,.036*breath-.21*s*slash,-.054*s)
  pose('hand'+side,-.07*raise+.041*j*F,0,0)
  let flex=walk*Math.max(0,bend)
  pose('thigh'+side,-1.418*sit-.392*swing*walk-.21*flex-.36*lift-.188*pants-(rh?.31:0)*boots-.204*lean*(rh?1:0),.019*s,s*(.065+.13*sit+.092*pants))
  pose('calf'+side,1.436*sit+.558*flex+.102*walk+.734*lift+.369*pants+(rh?.161:0)*boots+.492*lean*(rh?1:0),0,0)
  pose('foot'+side,-.14*sit-.27*flex+.083*swing*walk+.165*boots-.161*pants,.11*s,0)
  aimHand(h,s,V(s*.093,-.007,.221),sit)
  aimHand(h,s,V(-s*.081,rh?.177:.13,rh?.156:.138),lean)
  aimHand(h,s,V(rh?.086:.096,rh?.2+.026*sin(k*4):.074,.157),adj)
  aimHand(h,s,V(rh?-.132:.062+stain*.089,.044+.01*j,.187),clean)
  aimHand(h,s,V(s*(.011+.122*clapt**1.5),.229+.022*j,.263-.039*clapt),clap)
  aimHand(h,s,V(s*.086,.149+.037*sin(3*age),.217),guard)
  aimHand(h,s,V(s*.134,.038,.154),chest)
  let closed=1-(.874*clap+.32*lean+.78*glove*(1-peak)*(.5+.5*cos(age*7)))
  for(let digit of ['index','middle','ring','pinky'])for(let q=1;q<=3;q++)pose(digit+'_0'+q+side,0,0,-s*closed*(q===2?.97:.68))
  if(clap>.01)pose('hand'+side,-.34*clap,-s*.75*clap,.45*s*clap)
 }
 if(salute)for(let {data,sample} of h.salute)data.b.quaternion.slerp(Q().fromArray(sample.evaluate(3.89+age*1.27)),salute)
 cloth(h,t,walk*.53,0,wings)
 for(let link of h.cloth){
  const {b,inv,w}=link.data
  if(sit&&link.first)b.quaternion.multiply(inv).multiply(by(-(link.front?1.25:.21)*sit,0,.029)).multiply(w)
 }
 if(h.seated)h.seated.g.setIndex(sit>.496?h.seated.short:h.seated.normal)
 if(h.cleaner){
  h.cleaner.visible=h.wipe.visible=clean>.1
  h.cleaner.position.set(-.134,.04,.207);h.wipe.position.set(.062+stain*.089,.064+.009*stain,.204);h.wipe.rotation.y=stain*.304
 }
 const hidden=Math.max(m.behind,glove,chest*.97,pants,boots,salute,head*.95)
 for(let {s,padMesh} of h.shoulders)padMesh.rotation.z=s*(.073*raisePad(s)+.071*wings)
 function raisePad(s){return s<0?weapon:shield}
 h.pivot.updateWorldMatrix(true,true)
 const baseQ=h.pivot.getWorldQuaternion(Q())
 for(let s of [-1,1]){
  let {grip,held}=h.hands[s],q=grip.getWorldQuaternion(Q()).invert().multiply(baseQ)
  let idle=[.041,.069,.166,.314,.034,.135,.094][i],slope=walk*.223
  let rot
  if(s<0){
   let side=idle+.113*F+.021*j+weapon*[.534,.202,.505,-.971,.478,.511,.471][i]-slash*[1.05,.418,1.122,-.97,.76,1.24,.79][i]
   if((i===2||i===5)&&!event)side=lerp(side,2.309+.014*j,F*(1-Math.max(weapon,shield*.26,wings*.6)))
   rot=by(.102+weapon*.21+slash*.593-slope,.08+.056*j+.31*slash,side)
  }else rot=i===3?by(.16+.18*weapon,-.19,-.4-.16*F+.967*weapon-.51*slash):
   by(-.096-.14*shield,.32+.042*j+.22*wings-.47*shield,.041-.131*shield)
  held.quaternion.copy(q).multiply(rot)
  held.visible=hidden<.959;held.scale.setScalar(Math.max(.002,1-hidden))
 }
 // Largura lateral e profundidade limitadas separadamente: as pontas recolhem no acampamento.
 let parked=m.behind,depart=event?S(0,1.15,D):0,shown=F*(1-depart)
 for(let {s,anchor,f} of h.wings){
  let flap=sin(1.77*k+s*.118)*.049+.019*cos(3.13*k)+.065*walk*sin(p)
  anchor.rotation.order='YXZ'
  anchor.rotation.y=s*(.771+.163*parked-.195*shown-.248*wings+flap)
  anchor.rotation.z=s*(.058+.037*j+.041*shown+.108*wings)
  let size=(1-parked*.731)*(1-.132*depart)
  f.scale.set((.429+.127*shown+.224*wings)*size,(.694+.14*shown+.033*wings)*size,(.48+.054*shown)*size)
  anchor.visible=true
 }
 const spark=Math.max(chest,salute)
 displayEffects(h,t,shown,hover,weapon,spark,wings,depart)
 h.flare.material.opacity=.34+.095*j+.61*weapon+.18*hover
 if(h.ruby)h.ruby.material.opacity=.32+.13*breath+.41*spark
 h.floor.position.copy(h.base.position);h.floor.position.y=Math.max(.001,h.base.position.y+.002)
 h.floor.scale.setScalar(h.d.h)
 h.seal.rotation.z=i+t*.047
 let bright=(1-parked)*(1-depart)
 h.seal.material.opacity=(.409+.487*hover+.17*F)*bright
 h.pool.material.opacity=(.098+.31*hover+.083*F)*bright
 h.ref.material.opacity=(.135+.064*hover+.056*F)*bright
 h.aura.material.opacity=(.063+.088*hover+.19*wings)*bright
 h.light.visible=h.aureole.visible=shown>.02&&wings>.001
 h.fx.amp.value=bright
 motes(h.fx,t,(.535+.31*hover+.463*F)*bright)
 h.floor.visible=h.base.visible&&sit<.2
 return weapon
}

// Envelope das penas em espaço local. Guardamos apenas extremos de suporte,
// de modo que cada quadro tenha custo independente da tesselação da malha.
function extremos(f){
 const pts=[],dirs=[]
 for(let i=0;i<60;i++){
  let a=i*2.39996323,y=(i+.5)/30-1,r=Math.sqrt(1-y*y)
  dirs.push(V(r*cos(a),y,r*sin(a)))
 }
 const scores=dirs.map(()=>-Infinity),v=V(),inv=f.matrixWorld.clone().invert()
 f.traverse(m=>{
  if(!m.isMesh)return
  const mat=new T.Matrix4().multiplyMatrices(inv,m.matrixWorld),pos=m.geometry.attributes.position
  for(let j=0;j<pos.count;j++){
   v.fromBufferAttribute(pos,j).applyMatrix4(mat)
   for(let k=0;k<dirs.length;k++){
    let x=v.dot(dirs[k])
    if(x>scores[k]){scores[k]=x;pts[k]=v.clone()}
   }
  }
 })
 return pts
}
// Recua a envergadura se a projeção das plumas invadir a linha de visão
// de outro elmo. A altura permanece intacta e o cálculo acompanha a câmera.
function espacoDasAsas(){
 const vp=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
 const heads=actors.map(h=>h.bones.head.b.getWorldPosition(V()).add(V(0,.054,0)).applyMatrix4(vp))
 for(const h of actors){
  if(!h.base.visible||h.now.behind>.97)continue
  let center=h.base.getWorldPosition(V()).applyMatrix4(vp)
  let lo=-Infinity,hi=Infinity
  for(let i=0;i<heads.length;i++){
   if(h.i===i||!actors[i].base.visible)continue
   let a=heads[i],dist=a.x-center.x
   if(Math.abs(dist)<.132||a.z<center.z-.0035)continue
   let margin=Math.min(Math.abs(dist)*.29,.09/cam.aspect)
   if(dist<0)lo=Math.max(lo,a.x+margin)
   else hi=Math.min(hi,a.x-margin)
  }
  for(let wing of h.wings){
   const f=wing.f
   f.updateWorldMatrix(true,false)
   if(!wing.ext){f.updateWorldMatrix(false,true);wing.ext=extremos(f)}
   const e=new T.Matrix4().multiplyMatrices(vp,f.matrixWorld).elements
   let ratio=1
   for(const v of wing.ext){
    const x=e[4]*v.y+e[12],w=e[7]*v.y+e[15],dx=e[0]*v.x+e[8]*v.z,dw=e[3]*v.x+e[11]*v.z
    if(dx>hi*dw)ratio=Math.min(ratio,(hi*w-x)/(dx-hi*dw))
    if(dx<lo*dw)ratio=Math.min(ratio,(lo*w-x)/(dx-lo*dw))
   }
   ratio=Math.max(.19,ratio)
   f.scale.x*=ratio;f.scale.z*=ratio
  }
 }
}
