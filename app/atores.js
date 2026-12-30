function copyRig(src){
 let list=x=>{let a=[];x.traverse(n=>a.push(n));return a}
 let dst=src.clone(true),a=list(src),b=list(dst),map=new Map(a.map((n,i)=>[n,b[i]]))
 a.forEach((n,i)=>{
  if(!n.isSkinnedMesh)return
  let m=b[i];m.skeleton=n.skeleton.clone();m.skeleton.bones=n.skeleton.bones.map(bone=>map.get(bone))
  m.bind(m.skeleton,n.bindMatrix);m.frustumCulled=false
 })
 dst.updateMatrixWorld(true);return dst
}
function finishArmor(h,obj){
 const i=h.i,d=h.d,g=obj.geometry=obj.geometry.clone(),K=REG[obj.name],pos=g.attributes.position,idx=g.index.array
 const mask=i===2?[]:[14,16,17]
 if(i===1)mask.push(1,2,3,47,49)
 if(i===4)mask.push(2,3)
 if(i===3)mask.push(26,32,34,36,39,44,41)
 let colors=[],indices=[]
 for(let j=0;j<idx.length;j+=3)if(!mask.includes(K[idx[j]]))indices.push(idx[j],idx[j+1],idx[j+2])
 g.setIndex(indices)
 if(obj.name==='Calcas'){
  let seated=[]
  for(let t=0;t<indices.length;t+=3){
    let k=K[indices[t]]
    if((k<=24&&k!==7&&k!==15)||k>=49)seated.push(...indices.slice(t,t+3))
  }
  h.seated={g,normal:g.index,short:new T.Uint16BufferAttribute(seated,1)}
 }
 for(let v=0;v<pos.count;v++){
  let k=K[v],shade=C(d.steel),x=pos.getX(v),y=pos.getY(v),z=pos.getZ(v)
  if(k>=25&&k<49&&k!==47||k===7){
   shade=C(d.cloth)
   y+=Math.max(0,.045-y)*[.15,.026,0,.37,.08,.234,.119][i]*(k===25?.63:1)
   if(i===3)x*=.72
  }else if([15,18,21,22,50,51,52].includes(k))shade=C(d.edge)
  else if([2,3,8,9,23,24].includes(k)&&i!==2)shade.lerp(C(d.edge),i===3?.23:.31)
  if((k===2||k===3)&&i===0){x*=1.13;y+=.018}
  if(k===0&&(i===1||i===4)&&Math.abs(x)<.091){z=.05+.73*(z-.05)}
  if(k===1&&i===3)y-=.004
  if(k===47||k===49)shade=C(d.color).multiplyScalar(2)
  colors.push(shade.r,shade.g,shade.b);pos.setXYZ(v,x,y,z)
 }
 let m=obj.material=obj.material.clone();m.vertexColors=true;m.envMapIntensity=.59;m.roughness*=1.04
 if(i!==2){
  m.onBeforeCompile=shader=>{
   shader.uniforms.tint={value:C(d.color)}
   shader.fragmentShader='uniform vec3 tint;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   float redMark=smoothstep(0.022,0.083,diffuseColor.r-diffuseColor.g*1.25);
   diffuseColor.rgb=mix(diffuseColor.rgb,tint*.76,redMark);`)
  }
  m.customProgramCacheKey=()=> 'kit'+i
 }
 g.setAttribute('color',attr(colors));if(indices.length===0)obj.visible=false
}
function createHero(gl,i){
 const h={gearParts:{},i,d:specs[i],base:group(sc),bones:{},wings:[],hands:{},shoulders:[]}
 h.pivot=group(h.base);h.pivot.scale.x=h.d.w
 const rig=h.rig=copyRig(gl.scene)
 rig.traverse(b=>{
  if(b.isSkinnedMesh){finishArmor(h,b);h.gearParts[b.name]=b}
  if(b.isBone){
   let world=b.getWorldQuaternion(Q());h.bones[b.name]={b,base:b.quaternion.clone(),w:world,inv:world.clone().invert()}
  }
 })
 h.pose=(n,x=0,y=0,z=0)=>{
  const {b,base,w,inv}=h.bones[n];b.quaternion.copy(base).multiply(inv).multiply(by(x,y,z)).multiply(w)
 }
 h.attach=(n,x=0,y=0,z=0)=>{
  const {b,inv}=h.bones[n],f=group(b);f.quaternion.copy(inv);return group(f,x,y,z)
 }
 let clip=gl.animations[0].clone()
 clip.tracks=clip.tracks.filter(t=>t.name.startsWith('det_'))
 h.salute=gl.animations[0].tracks.filter(tr=>!tr.name.startsWith('det_')).map(tr=>{
  let key=tr.name.split('.')[0],data=h.bones[key]
  return {data,key,sample:tr.createInterpolant(),rest:data.b.quaternion.clone()}
 })
 h.mix=new T.AnimationMixer(rig);h.mix.clipAction(clip).play()
 h.pivot.add(rig);rig.position.y=.5
 h.crest=h.attach('head');helmet(h,h.crest)
 if(i===5||i===6){
   let f=smith(h,h.crest)
   for(let side of [-1,1])for(let j=0;j<4;j++){
    f.rod([[side*.035,.038,.018-j*.01,.01],[side*(.069-.004*j),.075,-.016*j,.011],[side*(i===5?.112:.057),.136-j*.018,-.078-j*.016,.0008]],['#302838',h.d.edge,h.d.steel])
   }
   f.finish()
 }
 if(i===1||i===4){
  let body=h.attach('spine_02',0,.052,.01);relic(h,body,'peito')
  let ruby=glow(body,h.d.color,.105,0,.019,.12)
  h.ruby=ruby
 }
 for(let s of [-1,1]){
  let side=s===1?'_l':'_r'
  if(i===1||i===4){
   let pad=h.attach('det_ombreira'+side,-s*.093,-.079,.015)
   let padMesh=relic(h,pad,'ombreira'+side);h.shoulders.push({s,padMesh})
  }
  if(i===0||i===3){
   let g=h.attach('det_ombreira'+side,s*.065,.022,-.003),b=smith(h,g)
   for(let j=0;j<3;j++){
    let a=.085+.03*j;b.rod([[s*(.028-j*.019),-.026,0,.024],[s*a*.38,.012,-j*.018,.017],[s*a*(i===0?1:.52),.093-j*.018,-.043*j,.0001]],['#2f3442',h.d.edge,'#402c28'])
   }b.finish()
  }
  let anchor=h.attach('spine_03',0,-.007,-.116),f=wing(h,s,anchor)
  f.position.z=.103
  h.wings.push({s,anchor,f})
  const grip=h.attach('hand'+side,-s*.003,-.045,.004),held=group(grip),smithy=smith(h,held)
  h.hands[s]={grip,held}
  const color=h.d.color
  if(s===-1){
   if(i===0)smithy.axe()
   if(i===1)relic(h,held,'cajado')
   if(i===2)smithy.sword()
   if(i===3)smithy.sword(true,1)
   if(i===4)smithy.hammer()
   if(i===5||i===6){let item=props[i===5?'antique_estoc':'ornate_medieval_mace'].clone(true)
    held.add(item)
    item.scale.setScalar(i===5?.468:1.03)
   }
   h.flare=glow(held,color,[.187,.24,.139,.109,.195,.066,.109][i],0,[.355,.439,.1,.1,.34,.044,.46][i],[.069,.047,.04,.045,.104,.034,.05][i])
   h.length=[.529,.62,.643,.309,.497,.603,.524][i]
  }else{
   if(i===2||i===1||i===5){let sh=relic(h,held,'escudo');sh.position.z=.015;glow(held,color,.11,0,.038,.158)}
   if(i===3){smithy.sword(true,-1);glow(held,color,.114,0,.1,.039)}
   if(i===4||i===6){held.position.z=.048;smithy.disc();glow(held,color,.156,0,0,.113)}
   if(i===0){
    for(let j=0;j<3;j++)smithy.rod([[.01,.055,.024*j-.009,.012],[.035,.013,.024*j,.009],[.029,-.053,.026*j+.046,.0002]],['#332834','#dcc6ac','#965841'])
   }
  }
  smithy.finish()
  for(let finger of ['index','middle','ring','pinky'])for(let j=1;j<=3;j++)h.pose(finger+'_0'+j+side,0,0,-s*(j===2?.97:.68))
  h.pose('thumb_01'+side,-.43,s*.4,.2*s)
 }
 platform(h);ornament(h)
 for(let v of h.salute)v.rest.copy(v.data.b.quaternion)
 h.cloth=clip.tracks.filter(tr=>/det_(estola|manto|faixa)/.test(tr.name)).map(tr=>{
  const key=tr.name.split('.')[0],seg=Number(key.slice(-2))
  return {data:h.bones[key],phase:seg*.44,first:seg===1,side:key.includes('_r_')?-1:1,
   rear:/manto|costas/.test(key),front:/estola|frente/.test(key)}
 })
 h.fx=dust(h.floor,129,1);h.fx.tint.value=C(h.d.color);return h
}
