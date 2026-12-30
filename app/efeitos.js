function paint(size,draw){
 let c=document.createElement('canvas');c.width=c.height=size;let b=c.getContext('2d');b.translate(size/2,size/2);b.scale(size/2,size/2);draw(b)
 let a=new T.CanvasTexture(c);a.anisotropy=8;return a
}
const blur=paint(128,b=>{let g=b.createRadialGradient(0,0,0,0,0,1);for(let [p,a] of [[0,1],[.09,.8],[.26,.35],[.49,.124],[.78,.03],[1,0]])g.addColorStop(p,'rgba(255,255,255,'+a+')');b.fillStyle=g;b.fillRect(-1,-1,2,2)})
const shadowMap=paint(128,b=>{let g=b.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'#fff');g.addColorStop(.38,'#ffffffde');g.addColorStop(1,'#ffffff00');b.fillStyle=g;b.fillRect(-1,-1,2,2)})
const seals=paint(1024,b=>{
 b.strokeStyle=b.fillStyle='white'
 const circle=(r,w)=>{b.lineWidth=w;b.beginPath();b.arc(0,0,r,0,TAU);b.stroke()}
 const trace=(w,...arr)=>{b.beginPath();b.lineWidth=w;for(let [x,y] of arr)b.lineTo(x,y);b.stroke()}
 for(let d of [.59,.67,.696,.86,.886,.9])circle(d,d===.86?.007:.003)
 for(let j=0;j<96;j++){
  b.rotate(TAU/96);trace(j%4?.003:.006,[0,.9],[0,j%4?.916:.938])
  if(j%12===0){
   trace(.007,[0,.996],[.039,.826],[0,.644],[-.039,.826],[0,.996]);trace(.009,[0,.936],[0,.768])
   trace(.004,[0,.86],[.34,.34],[.86,0])
  }else if(j%2===0){
   trace(.007,[-.028,.75],[.025,.823],[0,.765],[0,.733])
   if(j%3)trace(.006,[.03,.752],[-.017,.817]);else trace(.004,[.019,.74],[-.02,.75],[.025,.775])
  }
 }
})
const plane=new T.PlaneGeometry(1,1),blend={blending:T.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false}
function glow(parent,color,size,x,y,z,opacity=.98){
 let s=new T.Sprite(new T.SpriteMaterial({...blend,color,map:blur,opacity}));parent.add(s);s.position.set(x,y,z);s.scale.setScalar(size);return s
}
function surface(parent,map,color,x,y,z,w,d,opacity,black=false){
 let mat=new T.MeshBasicMaterial({...blend,map,color,opacity,side:T.DoubleSide})
 if(black)mat.blending=T.NormalBlending
 let a=mesh(parent,plane,mat);a.rotation.x=-pi/2;a.scale.set(w,d,1);a.position.set(x,y,z);return a
}
function platform(h){
 let g=h.floor=group(sc)
 h.sh=surface(g,shadowMap,0x000000,0,.001,.014,.87,.5,.94,true)
 for(let s of [-1,1])surface(g,shadowMap,0x000000,.077*s,.002,.08,.21,.36,.99,true)
 h.seal=surface(g,seals,h.d.color,0,.003,.04,.79,.79,.65)
 h.pool=surface(g,blur,h.d.color,0,.004,.04,1.12,.87,.41)
 h.ref=surface(g,blur,h.d.color,0,.002,.46,.35,1.14,.27)
 h.aura=glow(g,h.d.color,1.1,0,.54,-.44,.3)
}
function dust(parent,n,type){
 let g=new T.BufferGeometry(),p=new Float32Array(3*n),seed=new Float32Array(4*n),q=566
 const rand=()=>{q=(q*16807)%2147483647;return q/2147483647}
 for(let j=0;j<n*4;j++)seed[j]=rand()
 g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('seed',new T.BufferAttribute(seed,4))
 let m=new T.ShaderMaterial({...blend,uniforms:{time:{value:0},tint:{value:C('#ffa763')},amp:{value:1},res:{value:1}},
 vertexShader:`
 attribute vec4 seed;uniform float time,amp,res;uniform vec3 tint;varying vec4 shade;
 void main(){
  float a=seed.x*6.283185, life=fract(seed.z+time*(.18+.23*seed.y)),o=sin(life*3.14159);
  float w=seed.w;
  vec3 p; float size;
  #if KIND==0
    p=vec3(seed.x*6.-3.+.19*sin(time*.68+seed.y*9.)+life*.32,life*2.12-.1,seed.y*3.3-1.9);
    shade=vec4(mix(vec3(.46,.68,.91),tint,step(.45,seed.y)),o*amp*(.25+.75*w));
    size=.006+.018*pow(w,5.);
  #elif KIND==1
    a+=time*(.84+seed.y*.24)+life*1.67;
    p=vec3(cos(a)*(.415-.16*life+.16*w),life*1.3,sin(a)*.31);
    size=.009+.017*pow(w,3.);shade=vec4(tint,amp*o*w);
  #elif KIND==2
    a+=time*1.3+life*.83;
    float d=.94+.48*life*life+.066*sin(a*15.+time*4.);
    p=vec3(cos(a)*d,sin(a)*d,.04+life*life*.69);
    size=.009+.025*w; shade=vec4(mix(tint,vec3(1.),w*.6),amp*o);
  #else
    p=vec3(sin(a+time)*.053*life+seed.x*.03-.015,life*.27,seed.y*.08);size=.003+w*.008;
    shade=vec4(tint,amp*o);
  #endif
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  gl_PointSize=clamp(res*size/max(.01,gl_Position.w),1.25,29.);
 }`.replace('attribute vec4 seed;','#define KIND '+type+'\nattribute vec4 seed;'),
 fragmentShader:`varying vec4 shade;void main(){
 vec2 st=gl_PointCoord-.5;float d=length(st)*2.;
 gl_FragColor=vec4(shade.rgb,shade.a*(.72*exp(-d*d*4.)+.9*exp(-d*12.)));
 }`})
 let v=new T.Points(g,m);v.frustumCulled=false;parent.add(v);return m.uniforms
}
const wind=dust(sc,506,0),torch=[-1,1].map(s=>{let o=group(sc);return {o,s,fx:dust(o,65,3)}})
function motes(m,t,amp){m.time.value=t;m.amp.value=amp;m.res.value=r.domElement.height*1.85}
const opening=group(sc,1.056,.76,-4.191)
const vortex=mesh(opening,new T.PlaneGeometry(2.9,2.9),new T.ShaderMaterial({
 transparent:true,depthWrite:false,toneMapped:false,uniforms:{time:{value:0},tint:{value:C('#5cc4ff')}},
 vertexShader:`varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 p;uniform float time;uniform vec3 tint;
 float hash(vec2 v){vec3 p3=fract(v.xyx*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
 float noise(vec2 v){vec2 ip=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(mix(hash(ip),hash(ip+vec2(1,0)),f.x),mix(hash(ip+vec2(0,1)),hash(ip+vec2(1,1)),f.x),f.y);}
 float fbm(vec2 p){float r=0.,a=.58;for(int i=0;i<5;i++){r+=a*noise(p);p=mat2(1.61,1.23,-1.23,1.61)*p+4.;a*=.52;}return r;}
 void main(){
 float d=length(p),a=atan(p.y,p.x),t=time;float turn=a+3.75*d-t*1.33;
 vec2 s=vec2(cos(turn),sin(turn));float g=fbm(s*(d*3.5+.3)+t*.52);
 float n=fbm(p*4.4+g*2.2-t*.52);float k=fbm(s*vec2(7.,8.)+n*3.6+t*1.45);
 float edge=abs(d-.903-.14*(g-.5)-.044*(n-.5));float corona=.032/(edge+.012)+.03/(abs(d-1.013-.04*k)+.014);
 float stream=pow(min(1.,n*k*2.25),3.);
 float m=smoothstep(1.416,1.06,d);
 vec3 rgb=vec3(.006,.026,.081)+tint*(.074+n*stream*1.32+corona*.673+g*g*.51);
 rgb+=vec3(.95,1.,1.)*(pow(max(corona-.985,0.),1.66)+.47*stream+pow(1.-min(d,1.),6.));
 gl_FragColor=vec4(rgb,m*max(1.-smoothstep(.99,1.06,d),min(1.,corona*.5+stream)));
 }`.replace('smoothstep(1.416,1.06,d)','(1.-smoothstep(1.06,1.416,d))')
}))
vortex.renderOrder=12
const orbit=mesh(opening,plane,new T.MeshBasicMaterial({...blend,map:seals,color:'#ccf5ff'}))
orbit.position.z=.021;orbit.scale.setScalar(2.45);orbit.renderOrder=14
const sparks=dust(opening,1280,2)
const reflect=surface(sc,blur,'#70caff',.984,.006,-2.877,2.45,4.32,.8)
function gateFX(t,time,strength){
 const a=S(.45,1.93,time),b=S(4.3,4.62,time)
 opening.scale.setScalar(.731*a*(1+.012*sin(t*11))*(1+.17*b))
 opening.visible=reflect.visible=a>.004
 orbit.rotation.z=-t*.36;orbit.material.opacity=.75+.16*sin(t*4)
 vortex.material.uniforms.time.value=t;reflect.material.opacity=.94*a
 gateLight.position.set(1.056,.77,-3.812);gateLight.intensity=.14+a*(2+sin(t*7)+5*b)
 motes(sparks,t,1);css('go',b*(1-S(4.78,5.58,time)))
 css('bar',strength)
}
// Rastro em espaço de mundo. A posição é amostrada na lâmina, sem acompanhar a câmera.
function streak(){
 let g=new T.BufferGeometry(),p=new Float32Array(30*6),c=new Float32Array(30*6),ix=[]
 for(let j=0;j<29;j++){let n=j*2;ix.push(n,n+1,n+2,n+1,n+3,n+2)}
 g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('color',new T.BufferAttribute(c,3));g.setIndex(ix)
 let o=mesh(sc,g,new T.MeshBasicMaterial({...blend,side:T.DoubleSide,vertexColors:true})),list=[]
 o.frustumCulled=false
 return function(t,weapon,length,dye,strength){
  o.visible=false
  if(!strength||!weapon){list=[];return}
  const pt=y=>weapon.localToWorld(V(0,y,0))
  list.unshift([pt(length),pt(length*.61),t]);list=list.filter(u=>t-u[2]<.24).slice(0,30)
  if(list.length<2)return
  list.forEach(([a,b,stamp],j)=>{let v=(1-(t-stamp)/.24)*strength;a.toArray(p,j*6);b.toArray(p,j*6+3);C(dye).multiplyScalar(v*.91).toArray(c,j*6);C(dye).multiplyScalar(v*.04).toArray(c,j*6+3)})
  g.setDrawRange(0,6*(list.length-1));g.attributes.position.needsUpdate=g.attributes.color.needsUpdate=true;o.visible=true
 }
}
const trail=streak()
// Névoa junto ao piso, em dois planos independentes da pintura distante.
function fogPlane(x,y,z,W,H,opacity){
 let cloud=mesh(sc,plane,new T.ShaderMaterial({...blend,uniforms:{t:{value:0},alpha:{value:opacity}},
 vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`
 uniform float t,alpha;varying vec2 v;
 float hash(vec2 x){vec3 p=fract(x.xyx*.11369);p+=dot(p,p.yzx+19.19);return fract((p.x+p.y)*p.z);}
 float n(vec2 s){
 vec2 i=floor(s),u=fract(s);u=u*u*(3.-2.*u);
 return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),u.x),u.y);}
 void main(){
 vec2 p=v*vec2(15.,2.95)+vec2(-t*.166,.13*t);
 float m=.48*n(p)+.29*n(p*2.4+vec2(.32*t,1.))+.14*n(p*5.92)+.09*n(p*13.);
 float d=sin(v.y*3.14159)*smoothstep(.0,.3,v.x)*(1.-smoothstep(.7,1.,v.x));
 gl_FragColor=vec4(.54,.69,.82,alpha*pow(max(.0,m-.19),1.27)*d*d);
 }`}))
 cloud.position.set(x,y,z);cloud.scale.set(W,H,1);cloud.renderOrder=3
 return [cloud,opacity]
}
const mist=[fogPlane(0,.153,-.71,8,.72,.48),fogPlane(0,.068,.39,7.7,.364,.245)]
const flareTex=paint(256,b=>{
 b.fillStyle='#fff';b.shadowColor='#fff';b.shadowBlur=5
 for(let a=0;a<4;a++){
  b.rotate(pi/2);b.beginPath();b.moveTo(.028,.014);b.lineTo(0,a%2?.99:.36);b.lineTo(-.028,.014);b.fill()
 }
})
function bareFlash(g,x,y,z,size){
 const v=new T.Sprite(new T.SpriteMaterial({...blend,map:flareTex}))
 v.position.set(x,y,z);v.scale.setScalar(size);g.add(v);return v
}
// Cada assinatura acompanha um ponto da arma ou da couraça, inclusive no giro manual.
function ornament(h){
 const s=h.d.color,k=h.i,held=h.hands[-1].held
 h.motes=group(held,0,[.351,.444,.113,.104,.35,.045,.44][k],[.075,.045,.045,.044,.106,.042,.055][k])
 h.flare2=glow(h.motes,s,.28,0,0,.002,.38)
 h.star=bareFlash(h.motes,0,0,.005,.223)
 h.caster=dust(h.motes,120,2);h.caster.tint.value=C(s)
 h.sigil=mesh(h.motes,plane,new T.MeshBasicMaterial({...blend,map:seals,color:s,side:T.DoubleSide}))
 h.sigil.position.z=.007
 h.halo=group(h.floor,0,.69,-.48)
 h.aureole=mesh(h.halo,plane,new T.MeshBasicMaterial({...blend,map:seals,color:s,side:T.DoubleSide}))
 h.light=glow(h.halo,s,1.74,0,.105,0,.5)
 h.brilliance=bareFlash(h.attach('spine_03'),0,.012,.113,.184)
 h.twinkle=[]

 for(const {s:side,f} of h.wings){
  let [x,y,z]=[[.376,.512,-.099],[.688,.408,-.124],[.688,.408,-.124],[.414,.282,-.143],[.414,.282,-.143],[.376,.512,-.099],[.615,.4,-.13]][k]
  h.twinkle.push(bareFlash(f,side*x,y,z,.12))
 }
}
function displayEffects(h,t,F,hover,b,a,c,G){
 const k=h.i,p=t+k*1.825,gem=cos(p*2.14)*.5+.5,amp=F*(1-G),pulse=Math.max(a,b,c)
 const radius=.048+[.052,.092,.036,.024,.056,.032,.077][k]*b
 h.motes.scale.setScalar(radius)
 h.star.scale.setScalar((.062+.074*b+.038*hover+.053*gem)/radius)
 h.star.material.rotation=.23*sin(p)
 h.star.material.opacity=(.13+.68*gem**5+.48*b+.24*hover)*(1-G)
 h.flare2.scale.setScalar((.205+.164*b)/radius)
 h.flare2.material.opacity=(.224+.34*b+.12*gem+.104*hover)*(1-G)
 h.motes.visible=G<.98
 h.sigil.visible=b>.04
 h.sigil.rotation.z=p*1.96;h.sigil.scale.setScalar(k===1?2.62:1.98)
 h.sigil.material.opacity=b*(k===1?.9:.51)
 h.aureole.visible=amp>.01||hover>.05
 h.aureole.scale.setScalar(1.225+.35*c+.023*gem)
 h.aureole.material.opacity=.029*amp+.104*c+.17*hover
 h.aureole.rotation.z=-.17*p
 h.light.material.opacity=.079+.125*hover+.19*pulse
 h.brilliance.material.opacity=.76*a+.028*gem
 h.twinkle.forEach((o,j)=>{
   o.material.opacity=(.66*gem**6+.52*c)*amp
   o.material.rotation=sin(p+j)
 })
 motes(h.caster,t,(.25*hover+.18*amp+b)*.75)
}
// Velocidade avança ao longo de cada faixa. O impulso se dissipa antes da ponta.
function cloth(h,t,A,G,c){
 for(let link of h.cloth){
  let {b,inv,w}=link.data
  let wind=A*(link.rear?.475:link.front?-.157:.32)+.089*c+.042*sin(t*3.2-link.phase)
  let r=wind*(link.first?1:.136)
  let side=link.side*(.073*A+.032*c)*sin(t*5.02-link.phase)
  b.quaternion.multiply(inv).multiply(by(r,0,side)).multiply(w)
 }
}
