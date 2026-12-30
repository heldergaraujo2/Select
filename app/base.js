;(async()=>{
const $=id=>document.getElementById(id), T=THREE,pi=Math.PI,TAU=2*pi,sin=Math.sin,cos=Math.cos,
  lerp=(a,b,t)=>a+(b-a)*t,sat=x=>Math.min(1,Math.max(0,x)),
  smooth=x=>sat(x)**2*(3-2*sat(x)), S=(a,b,x)=>smooth((x-a)/(b-a)),
  rise=(a,b,c,d,t)=>S(a,b,t)-S(c,d,t),V=(...args)=>new T.Vector3(...args),C=h=>new T.Color(h),Q=()=>new T.Quaternion(),
  E=(x,y,z)=>new T.Euler(x,y,z,'YXZ'), by=(x,y,z)=>Q().setFromEuler(E(x,y,z)),
  attr=(a,n=3)=>new T.Float32BufferAttribute(a,n),
  group=(p,x=0,y=0,z=0)=>{let g=new T.Group();p.add(g);g.position.set(x,y,z);return g},
  mesh=(g,geom,mat)=>{let o=new T.Mesh(geom,mat);g.add(o);return o},
  bytes=s=>{let b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<a.length;i++)a[i]=b.charCodeAt(i);return a.buffer},
  qa=location.hash==='#qa', css=(k,v)=>document.documentElement.style.setProperty('--'+k,v)
const specs=[
 {name:'Varkos',title:'Berserker',level:352,color:'#ff5827',h:1.06,w:1.12,steel:'#907a7a',cloth:'#7c2222',edge:'#e8b18c',list:['Machado da Ruína','Placas do Abismo','Asas de Draconis']},
 {name:'Eldren',title:'Arcanista',level:389,color:'#54b9ff',h:.983,w:.946,steel:'#789cc9',cloth:'#305087',edge:'#e8c274',list:['Cajado de Auréon','Traje do Firmamento','Plumas Celestes']},
 {name:'Cael',title:'Templário',level:400,color:'#ffcc67',h:1.065,w:1,steel:'#fffcf8',cloth:'#efe2c5',edge:'#ffcf83',list:['Lâmina do Juramento','Armadura da Ordem','Asas do Arcanjo']},
 {name:'Sylas',title:'Assassino',level:367,color:'#40f8cb',h:.99,w:.926,steel:'#648a89',cloth:'#295654',edge:'#acc9c9',list:['Presas Gêmeas','Manto do Exílio','Lâminas do Vento']},
 {name:'Aster',title:'Paladino',level:395,color:'#ff9e42',h:1.041,w:1.05,steel:'#e7b16d',cloth:'#6b3931',edge:'#ffdb83',list:['Martelo do Sol','Couraça do Alvorecer','Coroa Solar']}
]
specs.push(
 {name:'Isolde',title:'Sentinela',level:381,color:'#b1d7ff',h:.987,w:.947,steel:'#a2a6bd',cloth:'#423659',edge:'#bda583',list:['Estoque de Ébano','Vestes da Vigília','Asas do Crepúsculo']},
 {name:'Darian',title:'Inquisidor',level:392,color:'#ef8452',h:1.067,w:1.102,steel:'#948777',cloth:'#3e2521',edge:'#c79966',list:['Maça da Penitência','Traje do Exílio','Plumas de Cinza']})
const marks=[
 'M7 3Q5 10 1 12Q9 14 13 9L30 30M25 3Q27 10 31 12Q23 14 19 9L2 30M9 5L28 28M23 5L4 28M10 19L6 17M22 19L26 17',
 'M16 2L10 10L16 17L22 10ZM6 5Q3 15 13 18L16 30L19 18Q29 15 26 5L22 15M16 5V13M5 23L12 20M27 23L20 20',
 'M16 2L20 6L28 8L26 20L16 30L6 20L4 8L12 6ZM16 6L17.7 12L23 13L17.6 15L16 25L14.4 15L9 13L14.3 12Z',
 'M3 3Q4 15 18 21L25 28L27 26L21 19Q8 10 3 3ZM29 3Q28 15 18 18M13 21L7 28L5 26L12 19M18 13L29 3M16 24L24 16M8 16L16 24',
 'M16 1L19 9L26 6L23 13L31 16L23 19L26 26L19 23L16 31L13 23L6 26L9 19L1 16L9 13L6 6L13 9ZM16 9L21 16L16 23L11 16Z',
 'M23 2L30 2L29 9L12 23L9 20ZM7 15L17 25M12 21L5 29L3 27L10 20M16 16L27 5',
 'M3 9L10 4Q16 10 22 4L29 9L25 17L22 14L23 27L16 30L9 27L10 14L7 17ZM10 4L16 14L22 4M16 14V25M10 17L16 21L22 17',
 'M16 28L13 17Q10 10 1 5Q1 20 12 26L7 17L13 21M16 28L19 17Q22 10 31 5Q31 20 20 26L25 17L19 21M3 13L9 18M29 13L23 18'
]
marks.push(marks[5],marks[4])
const svg=(path,w=32)=>'<svg aria-hidden="true" viewBox="0 0 '+w+' 32"><path d="'+path+'"/></svg>'
$('seal').innerHTML=svg('M2 17H43L58 14L66 3L74 14L89 17H130M47 20L57 21L66 28L75 21L85 20M59 17L66 6L73 17L66 24ZM66 11L68 17L66 20L64 17ZM54 9L61 12M78 9L71 12M66 24V31',132)
$('partyicon').innerHTML=svg('M16 4a5 5 0 1 0 .1 0M6 27V23Q16 12 26 23V27ZM8 8a4 4 0 0 0 0 8M24 8a4 4 0 0 1 0 8M2 25V21L6 19M30 25V21L26 19')
$('full').innerHTML=svg('M4 12V5H12M20 5H28V12M28 20V27H20M12 27H4V20')
$('drag').innerHTML=svg('M14 8C-3 9 0 22 13 22M9 17L14 22L8 26M18 8C35 9 32 22 20 22M16 3V15')
function fail(e){console.error(e);$('loading').style.opacity=1;$('info').textContent='Não foi possível abrir a cena 3D. Abra o arquivo baixado no Chrome ou Edge com aceleração gráfica ativa.'}
window.addEventListener('error',ev=>fail(ev.error))
const r=new T.WebGLRenderer({canvas:$('scene'),antialias:true,alpha:true,powerPreference:'high-performance',preserveDrawingBuffer:qa})
r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=.94;r.outputColorSpace=T.SRGBColorSpace;r.setClearColor(0,0)
const sc=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.04,35)
const dims=[512,256],hdr=new Float32Array(dims[0]*dims[1]*4)
const box=[[[-.7,.58,.75],[4.8,3.99,3.32],.666,.244],[[.91,.19,.35],[2.1,2.9,4.7],.27,.97],[[.1,.74,-.65],[5.93,7.51,8.1],.72,.29],[[-.8,-.04,-.59],[1.62,2.34,4.3],.16,.67],[[.81,.11,-.3],[4.7,3.73,2.14],.16,.87],[[0,-.59,.92],[1.5,1.81,2.2],.58,.143]].map(([v,c,w,h])=>{let d=V(...v).normalize(),u=V(0,1,0).cross(d).normalize(),b=d.clone().cross(u);return [d,u,b,c,w,h]})
for(let i=0;i<dims[1];i++)for(let k=0;k<dims[0];k++){
 let u=(k/dims[0]-.5)*pi*2,v=(i/dims[1]-.5)*pi,dir=V(Math.cos(u)*Math.cos(v),Math.sin(v),Math.sin(u)*Math.cos(v)),cols=[.077,.109,.164]
 for(const [d,a,b,c,w,h] of box)if(d.dot(dir)>.51&&Math.abs(a.dot(dir))<w&&Math.abs(b.dot(dir))<h)cols=cols.map((e,j)=>e+c[j])
 hdr.set([...cols,1],(i*512+k)*4)}
const el=new T.DataTexture(hdr,512,256,T.RGBAFormat,T.FloatType)
el.mapping=T.EquirectangularReflectionMapping;el.needsUpdate=true;el.magFilter=el.minFilter=T.LinearFilter
const pm=new T.PMREMGenerator(r);sc.environment=pm.fromEquirectangular(el).texture;pm.dispose();el.dispose()
async function ungzip(b){return new Response(new Blob([bytes(b)]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}
function direct(c,p,x,y,z){let a=new T.DirectionalLight(c,p);a.position.set(x,y,z);sc.add(a)}
direct(0xffe3c0,.68,-3,4,2.3);direct(0xa3bcfa,.32,4,1,1);direct(0xa1caff,1.617,1,2,-3)
const gateLight=new T.PointLight(0x72caff,0,4,1.4),key=new T.PointLight(0xffcb84,0,1.8,1.6)
sc.add(gateLight,key)
const REG=@@regioes.json@@,PARTS=@@reliquias.json@@,raw=await ungzip('@@reliquias.gz@@')
const tex=new T.TextureLoader()
const metalMap=tex.load('data:image/jpeg;base64,@@Forja.jpg@@'),feather=tex.load('data:image/webp;base64,@@Barbas.png@@')
for(const m of [metalMap,feather]){m.colorSpace=T.SRGBColorSpace;m.wrapS=m.wrapT=T.RepeatWrapping;m.anisotropy=4;m.flipY=false}
const wear=tex.load('data:image/jpeg;base64,@@Forja_N.jpg@@'),rough=tex.load('data:image/jpeg;base64,@@Forja_R.jpg@@'),barbs=tex.load('data:image/jpeg;base64,@@Barbas_N.jpg@@')
for(let m of [wear,rough,barbs]){m.wrapS=m.wrapT=T.RepeatWrapping;m.flipY=false;m.anisotropy=4}
const weathered={normalMap:wear,normalScale:new T.Vector2(1.45,-1.45),roughnessMap:rough,roughness:.441,metalness:.8,envMapIntensity:.49}
