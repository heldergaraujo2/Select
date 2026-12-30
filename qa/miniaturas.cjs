const {chromium}=require('playwright'),path=require('path'),{pathToFileURL}=require('url'),fs=require('fs')
;(async()=>{
let b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage']})
try{
 let p=await b.newPage({viewport:{width:900,height:500}})
 p.on('pageerror',e=>console.log(e.message.slice(0,300)))
 await p.goto(pathToFileURL(path.resolve('out/Select.html')).href+'#qa')
 await p.waitForFunction(()=>window.test,null,{timeout:60000})
 let data=await p.evaluate(()=>{
  const {actors,r,sc}=test,T=THREE,size=106,stage=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.01,9)
  stage.environment=sc.environment
  for(let [pos,str,col] of [[[-2,3,2.4],1.96,0xffe4bf],[[3,2,-3],3.3,0xbce5ff],[[1,0,3],.82,0xd2daff]]){
   let l=new T.DirectionalLight(col,str);l.position.set(...pos);stage.add(l)
  }
  r.setPixelRatio(1);r.setSize(size*8,size*7,false);r.autoClear=false;r.setClearColor(0x000000,0);r.clear()
  for(let h of actors){
   const i=h.i,parts=h.gearParts,all=[]
   h.base.position.set(0,0,0);h.base.rotation.set(0,0,0);h.base.scale.setScalar(1)
   stage.add(h.base)
   h.base.traverse(o=>{if(o.isMesh)all.push(o);if(o.isPoints||o.isSprite)o.visible=false})
   let V=(...p)=>new T.Vector3(...p)
   let root=h.hands[-1].held
   for(let j=0;j<8;j++){
    let piece=[parts.Elmo,parts.Peitoral,parts.Luvas,parts.Calcas,parts.Botas,root,h.hands[1].held,h.wings[1].anchor][j],extra=j===0?h.crest:null
    let show=new Set()
    piece.traverse(m=>show.add(m));extra?.traverse(m=>show.add(m))
    all.forEach(o=>o.visible=show.has(o))
    let center=V(...[[0,.872,.06],[0,.708,.06],[-.218,.532,.089],[0,.412,.091],[.106,.143,.061],[0,0,0],[0,0,0],[0,0,0]][j])
    let span=[.271,.413,.231,.293,.29,0,0,0][j]
    if(j>=5){
     let box=new T.Box3()
     h.base.updateMatrixWorld(true)
     for(let o of all)if(o.visible){
       o.geometry.computeBoundingBox();box.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld))
     }
     if(box.isEmpty())continue
     center=box.getCenter(V())
     let m=box.getSize(V());span=Math.max(m.x,m.y,m.z)*1.07
    }
    cam.left=cam.bottom=-span*.5;cam.right=cam.top=span*.5;cam.updateProjectionMatrix()
    cam.position.copy(center).add(V(j===7?-.93:.96,.23,2.66))
    cam.lookAt(center);cam.rotateZ(j===5?.822:j===7?.33:0)
    r.setViewport(j*size,(6-i)*size,size,size);r.setScissor(j*size,(6-i)*size,size,size);r.setScissorTest(true)
    r.render(stage,cam)
   }
   stage.remove(h.base)
  }
  return r.domElement.toDataURL('image/webp',.928).split(',')[1]
 })
 fs.writeFileSync('data/kit.webp',Buffer.from(data,'base64'))
}finally{await b.close()}
})()
