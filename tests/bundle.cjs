const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs');
const spec=require('../assets/bg3ro/pachet.json');
const root=path.resolve(__dirname,'..');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try {
  for(const width of [320,390,820,1440]){
   const page=await browser.newPage({viewport:{width,height:960},reducedMotion:'reduce'});
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.route('**/*',route=>{
    const url=new URL(route.request().url());
    const file=path.resolve(root,'.'+decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname));
    if(url.origin!=='https://local.test'||!file.startsWith(root+path.sep)||!fs.existsSync(file))return route.abort();
    return route.fulfill({path:file});
   });
   await page.goto('https://local.test/#descarcari',{waitUntil:'networkidle'});
   if(await page.locator('#cookie-dialog').isVisible())await page.locator('[data-cookie-essential]').click();
   const cards=page.locator('#extra-releases');
   await cards.scrollIntoViewIfNeeded({timeout:3000});
   await cards.locator('img').evaluateAll(imgs=>Promise.all(imgs.map(i=>{i.loading='eager';return i.decode()})));
   assert.equal(await cards.locator('img').count(),4);
   assert.equal(await cards.locator('a,button').count(),0);
   assert.deepEqual(errors,[]);
   for(const selector of ['#translation-releases .release-download','#github-quick-download']){
    assert.equal(await page.locator(selector).getAttribute('href',{timeout:2500}),spec.download_url);
   }
   assert.equal(await page.locator('#updates-feed .release-news').filter({hasText:spec.title}).count(),1);
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   for(const id of ['windows','macos']){
    const summary=page.locator('#install-'+id+' summary');
    await summary.click({timeout:3000});
    assert(await summary.evaluate(s=>s.parentElement.open));
    if(id==='windows')assert((await page.locator('#install-windows').innerText()).includes('DWrite.dll'));
   }
   console.log(width,'OK');
   await page.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
