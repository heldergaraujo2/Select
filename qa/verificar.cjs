const {chromium}=require('playwright'),path=require('path'),{pathToFileURL}=require('url'),assert=require('node:assert/strict')
;(async()=>{
 const cfg={headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage']}
 if(process.env.CHROME_PATH)cfg.executablePath=process.env.CHROME_PATH
 const b=await chromium.launch(cfg),errors=[]
 try{
 const page=await b.newPage({viewport:{width:1152,height:648}})
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,260))})
 page.on('request',q=>{if(q.url().startsWith('http'))errors.push('http')})
 await page.goto(pathToFileURL(path.resolve('out/Select.html')).href+'#qa')
 await page.waitForFunction(()=>!!window.test,null,{timeout:55000})
 const results=await page.evaluate(()=>{
  const {r,actors,cam,frame,sc}=test,T=THREE,report={people:actors.length,tests:0,items:0,gates:0,wingChecks:0,crossed:0,sight:1}
  // Validação geométrica adicional sem rasterizar milhares de quadros.
  const render=r.render.bind(r)
  r.render=()=>sc.updateMatrixWorld(true)
  let t=0;const step=dt=>{t+=dt;frame(t)},check=(ok,msg)=>{report.tests++;if(!ok)throw new Error(msg)}
  const btn=id=>document.getElementById(id).click()
  const screen=v=>v.clone().project(cam)
  function verify(seven=false){
   const heads=actors.map(h=>screen(h.bones.head.b.getWorldPosition(new T.Vector3()).add(new T.Vector3(0,.054,0))))
   for(let h of actors){
    if(!seven&&test.n!==h.i)continue
    for(let {anchor} of h.wings){
     let box=new T.Box3()
     anchor.traverse(o=>{
      if(!o.isMesh)return
      let p=o.geometry.attributes.position
      for(let i=0;i<p.count;i+=43){
       let q=new T.Vector3().fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld).project(cam)
       box.expandByPoint(q)
      }
     })
     heads.forEach((a,i)=>{
      if(i===h.i||a.z<box.min.z)return
      report.wingChecks++
      let gap=Math.max(a.x-box.max.x,box.min.x-a.x,a.y-box.max.y,box.min.y-a.y)
      report.sight=Math.min(gap,report.sight)
      if(gap<.019){report.crossed++;const key=h.i+"-"+i;report[key]=Math.min(report[key]||1,gap)}
     })
    }
   }
  }
  check(actors.length===7,'sete personagens')
  step(.73);verify(true);for(let j=0;j<4;j++){step(.67);verify(true)}
  let lineup=document.querySelectorAll('.person')
  for(let i=0;i<7;i++){
   lineup[i].click();step(2.625)
   let selected=test.n;check(test.mode==='focus'&&selected===actors.find(h=>h.d.name===document.getElementById('hero').textContent).i,'foco')
   check(test.data.filter(a=>a[2]).length===7,'companheiros visíveis')
   check(new Set(test.data.map(a=>a[0])).size===7,'posições')
   let v=test.targets.find(x=>x.i===selected)
   document.querySelector('canvas').dispatchEvent(new PointerEvent('pointermove',{clientX:v.x,clientY:v.y,pointerType:'mouse'}))
   let turned=0
   for(let a=0;a<63;a++){step(.103);turned=Math.max(turned,test.spin);if(a%4===0)verify()}
   check(turned>6.28,'giro completo');document.querySelector('canvas').dispatchEvent(new PointerEvent('pointerleave'))
   step(1.16)
   let slots=document.querySelectorAll('.gear')
   check(slots.length===8,'oito itens')
   slots.forEach((slot,j)=>{
    slot.click();step(.93);check(test.action===j,'apresentação')
    let b=actors[selected].bones
    for(let tag of ['head','hand_r','hand_l','thigh_l','calf_r','spine_01'])check(b[tag].b.matrixWorld.elements.every(Number.isFinite),'pose válida')
    if(j===7){verify();step(.38);verify();step(.56);verify();step(1.36)}else step(2.3)
    report.items++
   })
   btn('replay');step(1.636);check(test.action===8,'saudação');step(2.5)
   btn('next');step(2.75);check(test.n!==selected,'troca')
   btn('prev');step(2.7);check(test.n===selected,'retorno')
   btn('connect');step(2.67)
   check(test.mode==='gate'&&test.data.filter(a=>a[1]>.97).length===6,'aplausos '+test.mode+' '+JSON.stringify(test.data))
   check(actors[selected].base.rotation.y>3,'virada')
   step(2.56);check(actors[selected].base.position.z<-2,'caminhada')
   step(2.521);check(test.mode==='end','chegada');report.gates++
   btn('reset');step(.08);check(test.mode==='hall','retorno')
  }
  r.render=render
  return report
 })
 console.log(JSON.stringify(results))
 assert.deepEqual(errors,[])
 assert.equal(results.items,56);assert.equal(results.gates,7)
 assert.ok(results.wingChecks>1000);assert.equal(results.crossed,0)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
