// A abadia é construída em escala de personagem. Arcos, ameias e torres usam instâncias.
const props={},flags=[],flames=[],lamps=[],batches=new Map(),mini=[],works=new T.Group()
let seed=23027
const rand=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296), rnd=(a,b)=>lerp(a,b,rand())
function loadMap(base,ch,repeat=1){
 const t=tex.load('data:image/'+(ch==='alpha'?'webp':'jpeg')+';base64,'+base)
 if(ch==='alpha'||ch==='diff')t.colorSpace=T.SRGBColorSpace
 t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.setScalar(repeat);t.anisotropy=6;return t
}
const litho={
 wall:['@@stone_block_wall_diff.jpg@@','@@stone_block_wall_nor_gl.jpg@@','@@stone_block_wall_arm.jpg@@'],
 old:['@@rustic_stone_wall_diff.jpg@@','@@rustic_stone_wall_nor_gl.jpg@@','@@rustic_stone_wall_arm.jpg@@'],
 paving:['@@stone_floor_diff.jpg@@','@@stone_floor_nor_gl.jpg@@','@@stone_floor_arm.jpg@@'],
 slate:['@@slate_floor_02_diff.jpg@@','@@slate_floor_02_nor_gl.jpg@@','@@slate_floor_02_arm.jpg@@']
}
function pbr(id,tile,hue,power=.64){
 let [a,b,c]=litho[id]
 return new T.MeshStandardMaterial({map:loadMap(a,'diff',tile),normalMap:loadMap(b,'normal',tile),roughnessMap:loadMap(c,'arm',tile),normalScale:new T.Vector2(power,power),color:hue,envMapIntensity:.23,roughness:.93})
}
const wall=pbr('wall',1,'#888b95'),old=pbr('old',1,'#777976'),cut=pbr('slate',.5,'#898a88'),slate=pbr('slate',1,'#adadb0'),
 bronze=new T.MeshStandardMaterial({color:0x987449,metalness:.8,roughness:.44,map:metalMap}),iron=new T.MeshStandardMaterial({color:0x37373d,roughness:.49,metalness:.74}),
 basalt=new T.MeshStandardMaterial({color:0x262632,roughness:.9,envMapIntensity:.18}),golden=new T.MeshBasicMaterial({color:0xffb765}),
 wood=new T.MeshStandardMaterial({map:loadMap('@@Casca.jpg@@','diff'),color:0x644831,roughness:.78}),
 burn=new T.MeshStandardMaterial({map:wood.map,color:0x37241b,emissive:0xb62605,emissiveMap:wood.map}),
 grass=new T.MeshStandardMaterial({map:loadMap('@@Capim0.png@@','alpha'),alphaTest:.34,color:0x777b55,side:T.DoubleSide,roughness:1}),
 bush=new T.MeshStandardMaterial({map:loadMap('@@Ramos.png@@','alpha'),alphaTest:.41,color:0x454a34,side:T.DoubleSide,roughness:1})
const cube=new T.BoxGeometry(), colGeo=new T.CylinderGeometry(.5,.5,1,12),spike=new T.ConeGeometry(.5,1,8),rockGeo=new T.DodecahedronGeometry(.5,0)
function piece(geo,mat,x,y,z,w,h,d,rx=0,ry=0,rz=0,shade=1){
 let key=mat.uuid+geo.uuid
 if(!batches.has(key))batches.set(key,{geo,mat,list:[]})
 batches.get(key).list.push([new T.Matrix4().compose(V(x,y,z),by(rx,ry,rz),V(w,h,d)),C(0xffffff).multiplyScalar(shade)])
}
const stone=(...args)=>piece(cube,...args)
function bake(){
 for(const {geo,mat,list} of batches.values()){
  let m=new T.InstancedMesh(geo,mat,list.length)
  list.forEach(([a,c],i)=>{m.setMatrixAt(i,a);m.setColorAt(i,c)})
  m.receiveShadow=true;sc.add(m)
 }
 batches.clear()
}
function shade(x,y,z,w,d,o=.84){return surface(sc,shadowMap,0,x,y+.0009,z,w,d,o,true)}
function hoop3(m,x,y,z,R,width,flat=false,f=1){
 let g=mesh(sc,new T.TorusGeometry(R,width,6,96,TAU*f),m);g.position.set(x,y,z)
 if(flat)g.rotation.x=pi/2;return g
}
function stand(x,z,high,w){
 for(let [y,h,m] of [[.025,.07,1.56],[.084,.04,1.42],[.147,.102,1.23],[.219,.03,1.14],[high-.13,.05,1.13],[high-.074,.061,1.24],[high-.01,.053,1.47]]){
  piece(colGeo,cut,x,y,z,m*w,h,m*w,0,pi/12)
 }
 for(let i=0;i<Math.ceil((high-.34)/.39);i++){
  let n=Math.ceil((high-.34)/.39),h=(high-.34)/n
  piece(colGeo,i%3?wall:cut,x,.21+h*(i+.5),z,w,h-.003,w,0,rnd(-.025,.025),0,rnd(.67,1))
 }
 for(let j=0;j<8;j++){
  let a=j*pi/4
  piece(colGeo,cut,x+cos(a)*w*.447,high*.5,z+sin(a)*w*.447,w*.226,high-.28,w*.226)
 }
 shade(x,0,z,w*2.9,w*2.6)
}
function arch(x,y,z,R,w,deep,ratio=1.46,broken=0){
 const edge=(s,t)=>[x+s*R*(1-t*t*.82-.18*t),y+R*ratio*(t+.23*t*(1-t))]
 for(let s of [-1,1])for(let j=0;j<17;j++){
  if(broken&&s===Math.sign(broken)&&j>=Math.abs(broken))continue
  let [a,b]=edge(s,j/17),[c,d]=edge(s,(j+1)/17),ang=Math.atan2(d-b,c-a)
  let dx=(a+c)/2,dy=(b+d)/2,L=Math.hypot(d-b,c-a)
  stone(j%2?old:wall,dx,dy,z,L*1.06,w,deep,0,0,ang,rnd(.72,1.2))
  for(let k of [-1,1])stone(cut,dx-sin(ang)*k*w*.43,dy+cos(ang)*k*w*.43,z+deep*.5,L*1.1,w*.164,.073,0,0,ang)
 }
}
function hanging(x,y,z,w,h){
 let g=new T.PlaneGeometry(w,h,18,28),mt=new T.MeshStandardMaterial({map:banner,color:0xcbadb5,side:T.DoubleSide,roughness:.96,alphaTest:.44})
 let v=mesh(sc,g,mt);v.position.set(x,y,z)
 flags.push([g,g.attributes.position.array.slice(),rand()*7])
 stone(iron,x,y+h/2,z,w*1.32,.022,.035)
}
const banner=paint(512,b=>{
 b.fillStyle='#64212b';b.beginPath();b.moveTo(-1,-1);b.lineTo(1,-1)
 for(let i=1;i>=-1;i-=.007)b.lineTo(i,.96-.17*Math.abs(i)-rand()**12*.12-.05*(sin(20*i)+1))
 b.closePath();b.fill();b.clip();b.strokeStyle='#a48951';b.lineWidth=.02;b.strokeRect(-.91,-1.1,1.82,2.2)
 b.scale(1,.49);b.translate(0,-.41)
 b.fillStyle='#b19c70'
 for(let j=0;j<4;j++){
  b.beginPath();b.moveTo(-.088,.01);b.lineTo(-.193,.56);b.lineTo(0,.48);b.lineTo(.193,.56);b.lineTo(.088,.01);b.fill();b.rotate(pi/2)
 }
 for(let j=0;j<3000;j++){b.fillStyle='rgba(19,11,10,'+rand()*.38+')';b.fillRect(rand()*2-1,rand()*4-1.6,.009,rand()*.057)}
})
banner.colorSpace=T.SRGBColorSpace
function horizon(){
 cam.far=118;sc.fog=new T.FogExp2(0x324358,.052)
 const sky=mesh(sc,new T.SphereGeometry(91,40,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{t:{value:0}},
 vertexShader:`varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 v;uniform float t;
 float h(vec2 p){vec3 b=fract(p.xyx*.1031);b+=dot(b,b.yzx+33.33);return fract((b.x+b.y)*b.z);}
 float n(vec2 u){vec2 a=floor(u),b=fract(u);b=b*b*(3.-2.*b);return mix(mix(h(a),h(a+vec2(1,0)),b.x),mix(h(a+vec2(0,1)),h(a+1.),b.x),b.y);}
 float fb(vec2 p){float s=0.,a=.55;for(int i=0;i<7;i++){s+=a*n(p);p=mat2(1.61,1.36,-1.36,1.61)*p+.437;a*=.515;}return s;}
 void main(){
 vec3 d=normalize(v);vec2 p=d.xy/max(.32,-d.z);
 vec2 u=p*vec2(6.,11.)+vec2(t*.011,4.9);float a=fb(u+fb(u*1.35));
 vec2 m=(p-vec2(.139,.163))/.039;
 float l=length(m);float halo=exp(-.79*l);
 vec3 moon=vec3(.84,.923,1.)*(.94+fb(m*2.58)*.117-.229*smoothstep(.5,.65,fb(m*3.99)));
 float cloud=smoothstep(.38,.765,a);
 vec3 sky=mix(vec3(.17,.244,.335),vec3(.016,.034,.078),smoothstep(-.052,.236,d.y));
 sky+=vec3(.56,.732,.92)*halo*.86;
 sky+=step(.99847,h(floor(p*701.)))*.45*(1.-cloud);
 sky+=vec3(.05,.068,.096)*smoothstep(.36,.61,a);sky=mix(sky,moon,1.-smoothstep(.979,1.,l));
 sky=mix(sky,vec3(.24,.34,.442)*(.54+halo*1.56+fb(u*3.)*.78),cloud*.58*(.25+.75*smoothstep(.98,1.63,l)));
 gl_FragColor=vec4(sky,1.);
 }`}))
 sky.onBeforeRender=()=>{sky.material.uniforms.t.value=time;sky.position.copy(cam.position)}
 for(let j=0;j<3;j++){
  let g=new T.PlaneGeometry(103,1,295,15),p=g.attributes.position
  for(let q=0;q<p.count;q++){
   let x=p.getX(q),v=p.getY(q)+.5
   let y0=2.95+2.75*Math.abs(sin(x*.24+j*3.45))+.87*sin(x*2.3)+.46*sin(x*6.21)+.4*sin(x*11.97)+rand()*.74
   p.setXYZ(q,x,v*y0-2-j*.5,2.3*(1-v)+rand()*.5)
  }
  g.computeVertexNormals()
  let m=mesh(sc,g,new T.MeshStandardMaterial({color:0x293849,roughness:1,envMapIntensity:.24,flatShading:true,side:T.DoubleSide}))
  m.position.z=-34+j*7
 }
 for(let j=0;j<38;j++){
  let x=rnd(3.694,6.41),z=rnd(-15,-13.5),w=rnd(.125,.341),h=.979+Math.exp(-((x-4.433)**2)*1.23)*1.154+rnd(0,.74)
  stone(basalt,x,h*.5-1,z,w,h+2,w)
  stone(cut,x,h,z,w*1.21,w*.17,w*1.21)
  for(let s of [-1,1]){
    piece(colGeo,basalt,x+s*w*.52,h*.45,z+w*.37,w*.26,h,w*.26)
    piece(spike,basalt,x+s*w*.52,h,z+w*.37,w*.38,w*.99,w*.38)
  }
  piece(spike,basalt,x,h+w*.94,z,w*1.48,w*2.26,w*1.48)
  for(let s=0;s<7;s++)stone(golden,x+rnd(-w*.34,w*.34),rnd(h-1,h-.12),z+w*.51,.021,.065,.036)
 }
}
function ground(){
 let floor=pbr('paving',10,'#797779',1.13);floor.roughness=.975;floor.metalness=.101;floor.envMapIntensity=.096
 floor.color.set(0x4f5158)
 floor.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 wPos;\n'+s.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nwPos=(modelMatrix*vec4(transformed,1.)).xyz;')
  s.fragmentShader='varying vec3 wPos;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   vec2 q=wPos.xz;
   float slick=.29+.34*clamp(dot(normal,vec3(.32,.95,.08)),0.,1.);
   vec3 reflected=vec3(0.);
   for(int i=0;i<3;i++){
    float j=float(i);
    vec2 source=i==0?vec2(.82,-.9):(i==1?vec2(-1.69,-.3):vec2(.17,-3.4));
    float dx=abs(q.x-source.x-.042*sin(q.y*22.+normal.x*2.)+.12*normal.x);
    float streak=exp(-dx*(i==2?3.6:8.7))*exp(-abs(q.y-source.y-.56)*.94);
    reflected+=(i==2?vec3(.058,.098,.176):vec3(.649,.213,.054))*streak;
   }
   outgoingLight=outgoingLight*vec3(.68,.798,1.01)+reflected*(.21+2.6*abs(normal.x))*slick;
   #include <opaque_fragment>`)
 }
 const bed=mesh(sc,new T.PlaneGeometry(23,23),floor);bed.rotation.x=-pi*.5;bed.receiveShadow=true
 let mat=pbr('slate',1,'#999894',.66);mat.roughness=1.09;mat.metalness=.19;mat.envMapIntensity=.232;mat.color.set(0x6c7077)
 for(let [R,y,h] of [[.877,.011,.023],[.816,.033,.024],[.756,.054,.024]]){
  let o=mesh(sc,new T.CylinderGeometry(R,R+.014,h,88),mat);o.position.y=y;o.receiveShadow=true
 }
 for(let R of [.32,.46,.49,.663,.68,.751,.813,.856])hoop3(bronze,0,R<.78?.067:R<.82?.046:.025,0,R,.0032,true)
 for(let j=0;j<48;j++){
   let a=j*TAU/48
   stone(bronze,.582*cos(a),.067,.582*sin(a),j%6?.078:.171,.002,.005,0,-a)
 }
 const m=surface(sc,seals,0xd5b771,0,.0675,0,1.54,1.54,.38);m.material.blending=T.NormalBlending
 for(let i=0;i<420;i++){
  let x=rnd(-3.5,3.5),z=rnd(-4.2,1.32)
  if(Math.hypot(x,z)<1.025||Math.abs(x)<1.46&&z<.067&&z>-4.26)continue
  let w=rnd(.017,.148)
  if(i%3===0)piece(rockGeo,cut,x,-.006,z,w,w*.59,w*.98,rand(),rand(),rand())
  if(Math.abs(x)>1.55||z<-1.8){
   let mat=i%7?grass:bush
   for(let j=0;j<3;j++)piece(plane,mat,x,.36*w,z,w*1.76,w*1.4,w,0,rand()*pi)
  }
 }
}
function ruins(){
 for(let s of [-1,1]){
  for(let j=0;j<4;j++){
   let z=.28-j*1.22,x=s*(2.911+.26*j)
   stand(x,z,rnd(1.22,2.28),.49)
   if(j!==2)hanging(x,1.22,z+.35,.409,1.32)
   stone(old,x,.328,z-.51,.46,.66,1.066)
  }
  let x=s*2.63
  stand(x,-4.39,1.36,.41);stand(x+s*1.41,-4.39,1.36,.41);arch(x+s*.705,1.36,-4.39,.705,.21,.39,1.39,s*9)
  for(let j=0;j<7;j++){
   stone(j%2?wall:old,s*2.497,.115+j*.243,-4.538,.62,.241,.37)
   stone(j%2?old:wall,s*3.662,.116+j*.243,-4.538,.49,.242,.51)
  }
  for(let j=0;j<31;j++){
   let k=j%11
   stone(old,s*(2.134+k*.248),rnd(.1,.28)+.197*Math.floor(j/11),-4.81,.247,.24,.431,0,rand()*.06,rand()*.055)
  }
 }
 for(let j=0;j<4;j++){
   let x=-3.01+j*1.085
   stand(x,-5.92,1.613,.31)
   for(let k=0;k<(j===2?4:8);k++)stone(k%2?wall:old,x,.173+.229*k,-6.019,.435,.228,.361)
   if(j!==3)for(let k=0;k<3;k++)stone(old,x+.49,k*.196+.09,-6.011,.81,.193,.29)
   for(let s of [-1,1]){
    stand(x+s*.205,-5.792,1.378,.085)
    piece(spike,cut,x+s*.205,1.529,-5.792,.119,.351,.119)
   }
   if(j<3)arch(x+.542,1.61,-5.92,.542,.161,.301,1.67,j===1?10:0)
   if(j%2===0)hanging(x,1.43,-5.72,.369,1.09)
 }
 for(let j=0;j<12;j++){
  if(j===6||j===7)continue
  let x=-5.9+j*1.13
  stand(x,-8.04,.86,.289)
  if(j<11&&j!==5)arch(x+.565,.86,-8.04,.565,.142,.24,1.28,j===8?6:0)
 }
 // Rosácea partida e moldura de pedras da passagem.
 for(let s of [-1,1]){
  stand(1.056+s*.859,-4.293,.729,.219)
  piece(spike,basalt,1.056+s*.859,1.015,-4.293,.281,.75,.281)
 }
 for(let j=0;j<47;j++){
  let t=TAU*j/47
  stone(j%3?wall:cut,1.056+.843*cos(t),.748+.843*sin(t),-4.331,.205,.114,.28,0,0,t,rnd(.64,1))
  if(j%4===0)stone(bronze,1.056+.84*cos(t),.748+.84*sin(t),-4.162,.039,.041,.062,0,0,t+.785)
 }
 for(let radius of [.741,.788,.882,.939])hoop3(radius<.78?bronze:cut,1.056,.744,-4.174,radius,.012)
 const inscription=paint(1024,b=>{
  b.strokeStyle=b.fillStyle='white';b.lineWidth=.0045
  for(let i=0;i<50;i++){
   b.rotate(TAU/50)
   b.beginPath();b.moveTo(-.018,.938);b.lineTo(.018,.876);b.lineTo(.011,.928);b.lineTo(-.014,.907);b.stroke()
   if(i%2===1){b.beginPath();b.moveTo(-.019,.892);b.lineTo(.02,.925);b.stroke()}
   if(i%5===0)b.fillRect(.06,.914,.008,.008)
  }
 })
 let glyph=mesh(sc,plane,new T.MeshBasicMaterial({...blend,color:0x7fbbe8,map:inscription,opacity:.84}))
 glyph.position.set(1.056,.744,-4.145);glyph.scale.setScalar(1.848)
 let ds=props.large_castle_door.clone(true);sc.add(ds);ds.position.set(-2.412,0,-3.103);ds.scale.set(.531,.514,.66);props.door=ds
 // Pedra alta com platô para o vigia e assentos ao redor do fogo.
 let model=props.rock_moss_set_01
 function prop(src,x,y,z,W,H,D,rot=0){
  let o=src.clone(true);o.position.set(0,0,0);o.rotation.set(0,0,0)
  let size=V(),box=new T.Box3().setFromObject(o);box.getSize(size)
  let top=group(sc,x,y,z);top.rotation.y=rot;top.add(o)
  let center=box.getCenter(V());o.position.set(-center.x,-box.min.y,-center.z)
  top.scale.set(W/size.x,H/size.y,D/size.z);shade(x,.001,z,W*1.34,D*1.31)
  return top
 }
 const rock=(j,...v)=>prop(model.children[j%model.children.length],...v)
 rock(1,-1.39,-.106,-1.934,.96,1.069,1.01)
 rock(0,-1.63,-.084,-1.41,.498,.49,.582)
 rock(4,-1.001,-.071,-1.95,.63,.47,.69)
 rock(3,.592,-.046,-1.742,.436,.364,.415)
 rock(2,1.189,-.064,-1.312,.462,.368,.443)
 for(let j=0;j<17;j++)rock(j,(j%2?-1:1)*rnd(1.8,3.21),-.157,rnd(-4.41,-1.24),rnd(.35,.92),rnd(.341,.87),rnd(.41,.88),rnd(0,6))
 for(let j=0;j<10;j++)prop(props.rock_07,rnd(1.37,2.39),-.013,rnd(-1.15,.05),.132,.081,.146,rand()*4)
 for(let j=0;j<4;j++){
  let x=rnd(-1.97,1.94),z=rnd(-3.59,-2.77)
  if(Math.abs(x-.762)>.601)prop(props.rock_07,x,-.014,z,.224,.107,.19,rand()*3)
 }
 prop(props.stone_fire_pit,.812,-.03,-.903,.56,.16,.56)
 for(let j=0;j<8;j++){
  let a=j*pi/4
  piece(colGeo,j%2?wood:burn,.812+.067*cos(a),.084,-.903+.067*sin(a),.047,.279,.047,0,pi-a,1.309)
 }
}
const fireTex=tex.load('data:image/webp;base64,@@brasa.webp@@')
fireTex.flipY=false;fireTex.generateMipmaps=false;fireTex.minFilter=T.LinearFilter
function flame(x,y,z,size,k=1){
 let mat=new T.ShaderMaterial({...blend,uniforms:{heat:{value:fireTex},stepNo:{value:0},power:{value:k}},side:T.DoubleSide,
 vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform sampler2D heat;uniform float stepNo,power;varying vec2 st;
 vec3 sampleFire(float t,vec2 uv){
  float i=mod(t,64.);return texture2D(heat,(vec2(mod(i,8.),floor(i/8.))+uv)/8.).xyz;
 }
 void main(){vec2 p=vec2(st.x,1.-st.y);vec3 f=mix(sampleFire(floor(stepNo),p),sampleFire(floor(stepNo)+1.,p),fract(stepNo));
 float v=f.r*.91+f.g*.31;vec3 hot=vec3(smoothstep(.086,.57,v),smoothstep(.45,1.14,v)*.83,smoothstep(.84,1.31,v)*.54);
 float opacity=power*smoothstep(.128,.81,v);
 gl_FragColor=vec4(hot+vec3(.15,.128,.117)*f.b,opacity+f.b*.164*power);
 }`})
 let o=mesh(sc,plane,mat);o.position.set(x,y+size*.435,z);o.scale.set(size*.779,size,1);o.renderOrder=4;flames.push([o,rand()*60])
}
function lamp(x,y,z,intensity,range){
 let o=new T.PointLight(0xff8434,intensity,range,1.7);o.position.set(x,y,z);sc.add(o);lamps.push([o,intensity])
 glow(sc,0xff771c,range*.53,x,y,z,.34)
}
function camp(){
 flame(.812,.103,-.903,.526,.88);flame(.751,.084,-.85,.372,.706);flame(.864,.087,-.798,.349,.69)
 lamp(.808,.417,-.862,.474,2.68)
 for(let j=0;j<2;j++){let {o}=torch[j];o.position.set(.766+.066*j,.22,-.86);o.scale.set(1.63,2.34,1.34)}
 for(let [x,z] of [[-1.86,-1.82],[-1.588,-.405],[1.73,-1.59],[-.212,-4.21],[2.266,-4.19]]){
  let h=z< -3?.59:.761
  piece(colGeo,iron,x,h/2,z,.035,h,.035)
  for(let j=0;j<6;j++){
   let w=.053+j*.013
   piece(colGeo,j===5?bronze:iron,x,h-.044+.012*j,z,w,.015,w)
  }
  for(let j=0;j<8;j++){
   let a=TAU*j/8
   piece(spike,iron,x+.052*cos(a),h+.024,z+.052*sin(a),.016,.112,.016,0,-a,-.26)
  }
  flame(x,h,z,.363);glow(sc,0xff8b36,.61,x,h+.112,z,.42)
 }
 lamp(-1.534,1.062,-.387,.441,2.62)
 for(let j=0;j<28;j++){
   let x=(j%3?-1:1)*rnd(1.32,1.68),z=rnd(-.877,.075),h=rnd(.035,.119)
   piece(colGeo,cut,x,h*.5,z,.027,h,.027)
   flame(x,h,z,.061);glow(sc,0xff9844,.142,x,h+.018,z,.55)
 }
}
function updateWorld(t,D){
 for(let [o,offset] of flames){
  o.rotation.y=Math.atan2(cam.position.x-o.position.x,cam.position.z-o.position.z)
  o.material.uniforms.stepNo.value=t*26+offset
 }
 for(let [o,base] of lamps)o.intensity=base*(1+.13*sin(t*15.47)+.093*sin(t*21.38)+.077*sin(t*5.92))
 for(let {fx} of torch)motes(fx,t,1.6)
 for(let [geo,home,j] of flags){
  let p=geo.attributes.position
  for(let n=0;n<p.count;n++){
   let x=home[n*3],y=home[n*3+1],k=(1-geo.attributes.uv.getY(n))
   p.setXYZ(n,x+.107*k*k*sin(t*1.53+j+y*4),y+.029*k*sin(t*3+j+x*7),k*(.067*sin(t*2.73+y*7+x*18)+.15*sin(3*y+t+j))+.024*cos(x*42))
  }
  p.needsUpdate=true;geo.computeVertexNormals()
 }
 for(let [o,v] of mist){o.material.uniforms.t.value=t;o.material.uniforms.alpha.value=v*.733}
 
}
function createWorld(){
 for(let m of [props.stone_fire_pit,props.rock_07,props.rock_moss_set_01,props.large_castle_door]){
  let seen=new Set()
  m.traverse(o=>{if(o.isMesh&&!seen.has(o.material)){
   seen.add(o.material);o.material.color.multiply(C(0xaea9ac));o.material.envMapIntensity=.134
  }})
 }
 horizon();ground();ruins();camp();bake()
 mist[0][0].position.z=-2.56;mist[1][0].position.z=-.48
 mist.push(fogPlane(.19,.74,-4.869,9,1.907,.97),fogPlane(0,.431,-2.87,9,1.472,.503))
}
