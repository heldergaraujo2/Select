const {chromium}=require('playwright'),path=require('path'),{pathToFileURL}=require('url'),assert=require('node:assert/strict'),fs=require('fs')
fs.mkdirSync('qa/tmp',{recursive:true})
;(async()=>{
 let b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage']})
 const errors=[]
 try{
 let p=await b.newPage({viewport:{width:1168,height:657}})
 p.on('pageerror',e=>{console.log(e.stack.slice(0,500));errors.push('error')})
 p.on('console',m=>{if(m.type()==='error'){console.log(m.text().slice(0,650));errors.push('error')}})
 p.on('request',q=>{if(q.url().startsWith('http'))errors.push('http')})
 await p.goto(pathToFileURL(path.resolve('out/Select.html')).href+'#qa')
 await p.waitForFunction(()=>!!window.test,null,{timeout:50000})
 let t=0
 const snap=async(n,d)=>{
  let z=await p.evaluate(t=>{test.frame(t);return [test.stats,test.mode,test.n]},t+=d)
  console.log(n,z)
  if(n)await p.screenshot({path:'qa/tmp/b'+n+'.jpg',quality:92,animations:'disabled',timeout:70000})
 }
 await snap('hall',1)
 await p.keyboard.press('4');await snap('camp',3.1)
 await p.locator('.gear').nth(7).click();await snap('wings',1.2)
 await p.locator('#connect').click();await snap('portal',2.77);await snap('pass',2.45)
 await snap('end',2.84);assert.equal(await p.evaluate(()=>test.mode),'end')
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
