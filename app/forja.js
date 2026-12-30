// As peças rígidas compartilham a geometria. As cores são definidas por liga, gema e pluma.
const forged=new Map()
function relic(h,parent,id){
 let k=h.i+id;if(forged.has(k)){let a=forged.get(k).clone();parent.add(a);return a}
 let [start,n,ni]=PARTS[id],data=new Int16Array(raw,start,n*9),idx=new Uint16Array(raw,start+n*18,ni)
 let p=[],c=[],norm=[],uv=[],a=h.i, plume=id.endsWith('p'),silver=a===2,solar=a===4
 const palette=[h.d.edge,'#965934','#edd19a',h.d.color,'#231713','#202936','#8796a9','#1b1215','#304679','#d1dde7','#396bea','#ffffff','#cefaff','#12121a'].map(C)
 if(silver||solar){palette[8]=C(silver?'#912926':'#b36320');palette[10]=C(silver?'#ce2732':'#ff9922');palette[4]=C('#52190d');palette[5]=C(silver?'#4c505b':'#6b3012')}
 for(let v=0,j=0;v<n;v++,j+=9){
  let m=data[j+8],x=data[j]/30000,y=data[j+1]/30000,z=data[j+2]/30000,u=data[j+6]/2048,w=data[j+7]/2048
  p.push(x,y,z);norm.push(data[j+3]/32000,data[j+4]/32000,data[j+5]/32000);uv.push(u,w)
  let color=palette[m].clone()
  if(plume){
    let t=1-w
    color=C('#6d8595').lerp(C('#fffefa'),S(0,.36,t)).lerp(C(a===1?'#184993':'#e5be82'),S(.63,1,t)*(.3+.7*S(.2,.63,Math.abs(x))))
    color.multiplyScalar(1.035-.34*Math.pow(Math.abs(u*2-1),3))
  }
  color.multiplyScalar(plume?(a===6?.118:.884):.875);c.push(color.r,color.g,color.b)
 }
 let g=new T.BufferGeometry();g.setAttribute('position',attr(p));g.setAttribute('normal',attr(norm));g.setAttribute('uv',attr(uv,2));g.setAttribute('color',attr(c));g.setIndex(new T.BufferAttribute(idx,1))
 let o=mesh(parent,g,new T.MeshStandardMaterial({map:plume?feather:metalMap,vertexColors:true,side:T.DoubleSide,alphaTest:plume?.36:0,...(plume?{metalness:.055,roughness:.68,normalMap:barbs,normalScale:new T.Vector2(.95,-.95),envMapIntensity:.74}:weathered)}))
 forged.set(k,o);return o
}
// Perfil facetado sobre um caminho livre, com ranhuras e nervuras em materiais separados.
function smith(h,out){
 let pos=[],uv=[],rgb=[],indices=[]
 const gold=h.d.edge,gem=h.d.color,iron='#343b4b',sil='#c0d2df'
 function rod(points,color,depth=.68,sides=8,angle=0){
  let vs=points.map(a=>V(...a)),k=pos.length/3,l=0
  for(let i=0;i<points.length;i++){
   let a=vs[i],w=points[i][3],ax=vs[Math.min(i+1,points.length-1)].clone().sub(vs[Math.max(0,i-1)]).normalize(),u=ax.clone().cross(Math.abs(ax.z)>.93?V(0,1,0):V(0,0,1)).normalize(),v=u.clone().cross(ax)
   if(i)l+=a.distanceTo(vs[i-1])
   for(let j=0;j<sides;j++){
    let t=TAU*j/sides+angle,b=a.clone().addScaledVector(u,w*cos(t)).addScaledVector(v,w*depth*sin(t)),co=C(Array.isArray(color)?color[j%color.length]:color)
    pos.push(b.x,b.y,b.z);co.multiplyScalar(j%3===1?.76:1);rgb.push(co.r,co.g,co.b);uv.push(j/sides,l*4)
    if(i){let b=k+i*sides+j,d=k+i*sides+(j+1)%sides;indices.push(b-sides,b,d,d,d-sides,b-sides)}
   }
  }
  let e=k+(points.length-1)*sides;for(let i=1;i<sides-1;i++)indices.push(k,k+i,k+i+1,e,e+i+1,e+i)
 }
 function spindle(x,y,z,L,r,color){rod([[x,y-L/2,z,0],[x,y-L*.24,z,r*.86],[x,y,z,r],[x,y+L*.19,z,r*.92],[x,y+L/2,z,.0003]],color,1,6)}
 function hoop(x,y,z,r,w,color,stretch=1){
  let t=[];for(let i=0;i<=32;i++){let a=i*pi/16;t.push([x+r*cos(a),y+stretch*r*sin(a),z,w])}rod(t,color,1,6)
 }
 function grip(yTop,yBot){
   rod([[0,yBot,0,.001],[0,yBot+.04,0,.009],[0,.05,0,.009],[0,yTop,0,.015]],['#8c6339','#321f1a',iron],1,12)
   for(let i=0;i<11;i++){let y=i*.009-.048;rod([[0,y,0,.01],[0,y+.003,0,.0104]],'#ac8d6f',1)}
   spindle(0,yBot+.02,0,.057,.017,gold);spindle(0,yBot+.02,.011,.029,.008,gem)
 }
 function sword(short=false,sign=1){
   grip(.105,-.12)
   const points=short?[[0,.049,0,.009],[0,.10,0,.022],[.006*sign,.15,0,.032],[.035*sign,.22,0,.028],[.092*sign,.29,0,.018],[.142*sign,.314,0,.0001]]:[[0,.057,0,.021],[0,.113,0,.041],[0,.17,0,.027],[0,.453,0,.021],[0,.539,0,.017],[0,.643,0,.0001]]
   rod(points,['#ecf4ff','#8898a7','#465467','#b2d3e9'],.36,8)
   for(let s of [-1,1]){
    rod(points.slice(1).map(([x,y,z,w],j)=>[x+s*w*.91,y,z+.001,j===4?.0003:.0025]),'#fff4de',1,5)
    rod([[0,.061,0,.008],[s*.035,.092,0,.018],[s*.081,.074,0,.011],[s*.101,.058,0,.0004]],[gold,'#79512a'],.66)
    rod([[s*.004,.071,.012,.004],[s*.035,.097,.009,.008],[s*.052,.138,.005,.004],[s*.07,.151,.003,.0004]],gold)
    rod([[s*.005,.089,.015,.007],[s*.018,.125,.011,.006],[s*.01,.167,.009,.003],[s*.005,.19,.009,.0001]],gold)
   }
   rod(points.slice(1).map(([x,y,z,w],j)=>[x,y,z+w*.365,j===4?.0001:.0035]),gem,.65,6)
   spindle(0,.098,.019,.083,.014,gold);spindle(0,.098,.029,.053,.008,gem)
 }
 function axe(){
   grip(.411,-.327)
   rod([[0,-.27,0,.016],[0,.335,0,.017],[0,.404,0,.025],[0,.55,0,.0002]],[gold,iron,iron,'#aa6539'],1,12)
   for(let j=0;j<6;j++)spindle(0,.12+j*.033,0,.037,.019,'#ac7335')
   for(let s of [-1,1]){
    for(let t of [-1,1]){
     let line=[[0,.355,0,.039],[s*.065,.356+t*.01,0,.029],[s*.124,.357+t*.035,0,.048],[s*.138,.357+t*.101,0,.027],[s*.097,.357+t*.17,0,.0002]]
     rod(line,[iron,'#67758a','#38222a','#1c2230'],.64,12)
     rod(line.map(([x,y,z,w],j)=>[x+s*w*.73,y+t*(j===3?.012:0),.014,j===4?.0001:.005]),gold)
     rod([[s*.027,.355,.027,.008],[s*.083,.355+t*.02,.023,.008],[s*.113,.355+t*.063,.034,.004],[s*.114,.355+t*.115,.017,.0002]],gem)
     rod([[s*.17,.355,.001,.014],[s*.169,.355+t*.06,.001,.012],[s*.15,.355+t*.119,0,.007],[s*.097,.357+t*.17,0,.0004]],sil,.36)
    }
   }
   hoop(0,.355,.028,.041,.009,gold);spindle(0,.355,.043,.123,.026,gem)
 }
 function hammer(){
   grip(.38,-.207);rod([[0,.073,0,.013],[0,.285,0,.017],[0,.381,0,.034],[0,.502,0,.0001]],[gold,iron],1)
   for(let s of [-1,1]){
    rod([[0,.34,0,.065],[s*.074,.34,0,.057],[s*.097,.34,0,.079],[s*.139,.34,0,.083],[s*.145,.34,0,.071]],[gold,iron,'#af6530'],.88,8,pi/8)
    for(let x of [.055,.09,.134])rod([[s*x,.34,0,.09],[s*(x+.009),.34,0,.081]],gold,.89,8,pi/8)
    for(let v of [-1,1])rod([[s*.015,.34,.063,.011],[s*.055,.34+v*.052,.049,.017],[s*.127,.34+v*.09,.031,.0001]],gold)
   }
   hoop(0,.34,.067,.037,.008,gold);spindle(0,.34,.077,.091,.024,gem)
 }
 function disc(){
  rod([[0,0,-.015,.13],[0,0,.013,.171],[0,0,.04,.143],[0,0,.065,.049],[0,0,.085,.01]],[iron,'#995123',iron,gold],1,32)
  for(let i=0;i<16;i++){
   let a=i*pi/8
   rod([[.045*cos(a),.045*sin(a),.069,.004],[.109*cos(a+.11),.109*sin(a+.11),.058,.015],[.131*cos(a+.09),.131*sin(a+.09),.05,.009],[(i%2?.159:.204)*cos(a),(i%2?.159:.204)*sin(a),.033,.0003]],gold,.52)
  }
  for(let r of [.042,.14,.161])hoop(0,0,r<.12?.074:.035,r,.006,gold)
  spindle(0,0,.088,.1,.034,gem)
 }
 function finish(){
  if(!indices.length)return
  let g=new T.BufferGeometry();g.setAttribute('position',attr(pos));g.setAttribute('uv',attr(uv,2));g.setAttribute('color',attr(rgb));g.setIndex(indices);g.computeVertexNormals()
  return mesh(out,g,new T.MeshStandardMaterial({map:metalMap,vertexColors:true,...weathered,side:T.DoubleSide}))
 }
 return {rod,spindle,hoop,sword,axe,hammer,disc,finish}
}
function helmet(h,g){
 const {rod,spindle,finish}=smith(h,g),k=h.i,c=h.d.edge,m=h.d.color
 if(k===1){relic(h,g,'elmo');glow(g,m,.101,0,.102,.087);return}
 for(let s of [-1,1]){
  if(k===0){
   const pts=[[.028,.041,0,.029],[.062,.063,0,.027],[.089,.109,-.015,.021],[.10,.159,-.032,.015],[.088,.207,-.018,.009],[.062,.245,.028,.0003]].map(([x,...a])=>[s*x,...a])
   rod(pts,['#261e20','#b59471','#6e5247','#33272b'],.93,12)
   for(let j=0;j<4;j++){let [x,y,z,w]=pts[j];rod([[x,y,z,w*1.11],[x,y+.008,z,w*1.1]],c,1)}
   rod([[s*.04,.012,.039,.009],[s*.05,.066,.042,.009],[s*.086,.094,.005,.001]],c)
  }
  if(k===3){
   for(let j=0;j<3;j++)rod([[s*.02,.014,.045-j*.006,.007],[s*.05,.06+j*.009,.029-j*.011,.013],[s*(.083+j*.015),.099+j*.032,-.08+j*.022,.0004]],['#242d33',c,'#327973'],.45)
  }
  if(k===4){
   for(let j=0;j<4;j++){
    let x=.013+j*.012
    rod([[s*x,.046,.037-j*.009,.006],[s*x,.087,.048-j*.012,.015],[s*x*1.6,.197-j*.02,.018-j*.016,.0001]],[c,'#754424',c,'#d89234'],.8)
   }
  }
  if(k!==2){rod([[0,.051,.065,.006],[s*.023,.067,.06,.009],[s*.045,.072,.039,.006],[s*.068,.108,.019,.0001]],c)
    rod([[s*.004,.05,.066,.002],[s*.019,.054,.065,.0025],[s*.035,.062,.059,.0002]],m)
    glow(g,m,.042,s*.018,.054,.07,.72)
  }
 }
 if(k!==2)spindle(0,.083,.059,.058,.009,m)
 finish()
}
function wing(h,sg,mount){
 const k=h.i,g=group(mount),gold=h.d.edge,hot=h.d.color,{rod,spindle,finish}=smith(h,g)
 if(k===1||k===2||k===6){
  for(let end of ['a','p'])relic(h,g,'asa'+(sg===1?'L':'R')+end)
  return g
 }
 const at=(x,y,z,w)=>[x*sg,y,z,w]
 if(k===0||k===5){
  const segments=[[.13,.178,-.048],[.38,.522,-.103],[.636,.419,-.182],[.79,.218,-.274],[.758,-.103,-.304],[.566,-.301,-.242],[.381,-.39,-.142],[.172,-.348,-.098]]
  let joint=[.24,.287,-.13],p=[],uv=[],co=[],index=[]
  const M=(a,b,t)=>a.map((n,i)=>lerp(n,b[i],t))
  for(let j=0;j<segments.length-1;j++){
   let base=p.length/3
   for(let i=0;i<=16;i++)for(let l=0;l<=14;l++){
    let f=i/16,t=l/14,b=M(segments[j],segments[j+1],t),[x,y,z]=M(joint,b,f*(1-.217*f*sin(pi*t)))
    p.push(sg*x,y,z-.053*sin(t*pi)*sin(pi*f)+.004*sin(t*pi*8)*f)
    uv.push(t*.23,f*.69)
    let q=C('#1b0b16').lerp(C(k===5?'#654c8a':'#af3022'),.23+.7*f*sin(t*pi))
    co.push(q.r,q.g,q.b)
    let u=base+i*15+l
    if(i*l)index.push(u-16,u-1,u,u,u-15,u-16)
   }
  }
  let geo=new T.BufferGeometry();geo.setAttribute('position',attr(p));geo.setAttribute('color',attr(co));geo.setAttribute('uv',attr(uv,2));geo.setIndex(index);geo.computeVertexNormals()
  mesh(g,geo,new T.MeshStandardMaterial({vertexColors:true,map:metalMap,side:T.DoubleSide,metalness:.27,roughness:.5}))
  rod([at(.012,-.06,-.023,.024),at(.107,.091,-.068,.031),at(.131,.213,-.09,.023),at(...joint,.046),at(.32,.456,-.09,.0004)],[gold,'#492f2b','#18161c'])
  segments.forEach((v,j)=>{
    let q=M(joint,v,.63);q[1]+=.025
    rod([at(...joint,.026),at(...q,.014),at(...v,.0002)],['#392523','#b58568','#231b24'],.93)
    rod([at(...joint.slice(0,2),joint[2]+.018,.006),at(q[0],q[1],q[2]+.012,.002),at(...v,.0001)],hot)
  })
  spindle(.24*sg,.287,-.094,.118,.016,hot);glow(g,hot,.15,sg*.24,.29,-.073)
 }else{
  for(let i=0;i<13;i++){
   let t=i/12,a=lerp(1.05,-.93,t),len=(i%2?.548:.735)*(1-.22*t)+(k===3?.064*cos(5*t):0),
   xy=(u,d,z,w)=>at(.085+len*u*cos(a)-sin(a)*d,.009+len*.79*u*sin(a)+cos(a)*d,-.102-u*.124+z,w),w=i%2?.024:.044
   rod([xy(.036,0,0,.015),xy(.31,.03,0,w*.82),xy(.59,.017,0,w),xy(.784,-.019,0,w*.54),xy(1,k===3?.04:-.024,0,.0002)],k===3?['#235255','#111920','#488781','#6e8b98']:[gold,'#502014','#ae6b32','#ffe5ad'],.42)
   rod([xy(.19,.014,.018,.004),xy(.54,.025,.021,.005),xy(.804,-.014,.014,.0025),xy(.92,0,.005,.0001)],i%2?gold:hot)
   rod([xy(.13,0,.016,.009),xy(.33,.016,.023,.014),xy(.57,.03,.026,.0002)],[gold,'#5c503a'])
   if(!(i%3)){let [x,y,z]=xy(.57,.03,.026,0);glow(g,hot,.086,x,y,z,.5)}
  }
  rod([at(.012,-.093,-.064,.01),at(.15,.008,-.067,.029),at(.233,.19,-.08,.023),at(.21,.34,-.088,.0004)],['#384751',gold])
 }
 finish();return g
}
