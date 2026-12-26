const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const url=pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'../LXMarkCarry.html'))).href;
const keep=process.argv[3];
const out=fs.mkdtempSync(path.join(keep||require('node:os').tmpdir(),'proof-'));
const write=(file,data)=>{fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,data)};
const wait=p=>p.waitForFunction(()=>document.querySelector('main')?.getAttribute('aria-busy')==='false');
const locale=p=>p.locator('html').getAttribute('lang');
async function layout(p){
  const issues=await p.evaluate(()=>{
    const broken=[];
    if(document.documentElement.scrollWidth>innerWidth+1)broken.push('page overflow');
    for(const b of document.querySelectorAll('button,select')){
      if(!b.offsetWidth)continue;
      if(!b.textContent.trim()&&!b.getAttribute('aria-label'))broken.push('missing label');
      if(b.scrollWidth>b.clientWidth+1)broken.push((b.id||b.innerText)+' overflow');
    }
    return broken;
  });
  assert.deepEqual(issues,[]);
}
async function run(channel){
  const b=await chromium.launch({channel,headless:true});
  const dir=path.join(out,channel);
  try{
    const opts={offline:true,locale:'zh-CN',acceptDownloads:true,viewport:{width:1440,height:930}};
    const ctx=await b.newContext(opts);ctx.setDefaultTimeout(45000);
    const errors=[];
    ctx.on('page',p=>p.on('pageerror',e=>errors.push(String(e))));
    ctx.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
    const open=async()=>{
      const q=await ctx.newPage();
      await q.goto(url);await wait(q);return q
    };
    let p=await open();
    const click=async id=>{await p.click('#'+id);await wait(p)};
    const load=async (file,folder=false)=>{
      await p.setInputFiles(folder?'#chooseFolder':'#chooseFiles',file);await wait(p);
    };
    const save=async target=>{
      const pending=p.waitForEvent('download',{timeout:10000});
      await click('save');
      const download=await pending;
      assert.match(download.suggestedFilename(),target.endsWith('.zip')?/\.zip$/:/\.md$/);
      await download.saveAs(path.join(dir,target));return fs.readFileSync(path.join(dir,target));
    };
    assert.equal(await locale(p),'en');
    assert.equal(await p.locator('#sheet button').count(),4);
    for(const lang of ['en','zh']){
      await click(lang);
      await p.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())));
      await layout(p);
      assert.ok(await p.locator('#sheet').evaluate(e=>e.scrollHeight<=e.clientHeight+1));
      if(keep&&channel==='msedge')await p.screenshot({path:path.join(keep,lang+'.png')});
    }
    await p.close();p=await open();
    assert.equal(await locale(p),'zh-CN');
    await click('en');await click('help');await p.keyboard.press('Escape');
    assert.equal(await p.locator('dialog').isVisible(),false);
    await p.locator('#sheet button').nth(2).focus();await p.keyboard.press('Enter');
    assert.match(await p.locator('#inspect').innerText(),/High Pass/);
    assert.ok(await p.locator('#pane').evaluate(e=>e.scrollTop>0));
    await click('source');await click('zip');
    const sourceTop=await p.locator('#pane').evaluate(e=>e.scrollTop);await click('zh');
    assert.equal(await p.locator('#source').getAttribute('aria-pressed'),'true');
    assert.equal(await p.locator('#zip').getAttribute('aria-pressed'),'true');
    assert.match(await p.locator('#inspect').innerText(),/High Pass/);
    assert.equal(await p.locator('#pane').evaluate(e=>e.scrollTop),sourceTop);
    assert.match(await p.locator('#page .focused').innerText(),/High Pass/);
    await click('clear');assert.ok(await p.isDisabled('#save'));
    await click('undo');assert.ok(await p.isEnabled('#save'));
    await click('en');await click('view');await click('md');
    for(const [width,height] of [[1280,768],[1024,720],[960,650],[768,480]]){
      await p.setViewportSize({width,height});await layout(p);
      await p.locator('#save').scrollIntoViewIfNeeded();
      assert.ok(await p.locator('#save').evaluate(b=>b.getBoundingClientRect().bottom<=innerHeight+1));
    }
    await p.setViewportSize({width:1440,height:930});
    await p.evaluate(()=>document.documentElement.style.fontSize='200%');await layout(p);
    await p.evaluate(()=>document.documentElement.style.fontSize='');
    const portable=await save('sample.md');
    const pictures=[...portable.toString().matchAll(/data:image\/jpeg;base64,([a-zA-Z0-9+/=]+)/g)].map(m=>Buffer.from(m[1],'base64'));
    assert.equal(pictures.length,4);
    await load(path.join(dir,'sample.md'));
    assert.equal(await p.locator('#sheet button').count(),4);
    assert.match(await p.locator('#sheet').innerText(),/Embedded/);
    await click('zip');await save('sample.zip');
    const root=path.join(dir,'root'),original='# 山\n![晨](<../插图 A/q.jpg> "早")\n![晚][pic]\n[pic]: b/q.jpg\n![复用](../插图%20A/q.jpg)\n`![假图](missing.jpg)`\n~~~\n![code](blocked)\n~~~\n<img src="https://example.invalid/x" onerror="window.hit=1"><script>window.hit=1</script>';
    const draft=path.join(root,'a','晨 读.md');
    write(draft,original);
    write(path.join(root,'插图 A','q.jpg'),pictures[0]);
    write(path.join(root,'a','b','q.jpg'),pictures[1]);
    write(path.join(root,'z.md'),'![](../bad.jpg)\n![](missing.jpg)\n![](https://example.invalid/image)\n![](q.jpg)');
    await load(root,true);
    await p.selectOption('#docs',{label:'a/晨 读.md'});await wait(p);
    assert.equal(await p.locator('#sheet button').count(),3);
    assert.ok(await p.isEnabled('#save'));
    assert.ok(!await p.evaluate(()=>window.hit));
    assert.equal(await p.locator('#page script, img[src^="http"]').count(),0);
    await click('md');await click('zh');assert.equal(await p.locator('#docs').inputValue(),'0');
    assert.match(await p.locator('#sheet').innerText(),/同名图片/);
    assert.match(await p.locator('#sheet').innerText(),/重复使用/);
    const custom=(await save('packed.md')).toString();
    assert.equal(custom.match(/data:image\/jpeg/g).length,3);
    assert.ok(custom.includes('window.hit=1'));
    assert.equal(fs.readFileSync(draft,'utf8'),original);
    await p.selectOption('#docs',{label:'z.md'});await wait(p);
    assert.ok(await p.isDisabled('#save'));
    const issues=await p.locator('#sheet').innerText();
    for(const label of ['路径越界','缺失','仅在线','匹配不唯一'])assert.ok(issues.includes(label),issues);
    await load(path.join(dir,'packed.md'));
    assert.ok(await p.isEnabled('#save'));await click('zip');await save('packed.zip');
    assert.ok(!await p.evaluate(()=>window.hit));
    await load({name:'broken.md',mimeType:'text/markdown',buffer:Buffer.from([255,254,255])});
    assert.match(await p.innerText('#notice'),/UTF-8/);
    assert.ok(await p.isEnabled('#save'));
    await load([{name:'m.md',mimeType:'text/markdown',buffer:Buffer.from('![](p.jpg) ![](https://example.invalid/1.png)')},
      {name:'p.jpg',mimeType:'image/jpeg',buffer:pictures[0]}]);
    assert.match(await p.innerText('#hint'),/网络/);
    assert.ok(await p.isEnabled('#save'));
    await p.evaluate(()=>{
      const dt=new DataTransfer();
      dt.items.add(new File(['# Drop test\n![](bad.png)'],'test.md'));
      dt.items.add(new File(['not an image'],'bad.png',{type:'image/png'}));
      window.dispatchEvent(new DragEvent('drop',{dataTransfer:dt}));
    });
    await wait(p);
    assert.match(await p.innerText('#sheet'),/不支持/);
    assert.ok(await p.isDisabled('#save'));
    await p.evaluate(()=>{
      const dt=new DataTransfer(),canvas=document.createElement('canvas');
      const bin=atob(canvas.toDataURL().split(',')[1]);
      dt.items.add(new File(['# Test\n![](插图.png)'],'中文.md'));
      dt.items.add(new File([Uint8Array.from(bin,c=>c.charCodeAt(0))],'插图.png'));
      window.dispatchEvent(new DragEvent('drop',{dataTransfer:dt}));
    });
    await wait(p);
    assert.ok(await p.isEnabled('#save'));
    assert.match(await p.innerText('#sheet'),/插图\.png/);
    await p.evaluate(()=>localStorage.setItem('LXMarkCarry.language','zz'));
    await p.reload();await wait(p);assert.equal(await locale(p),'en');
    await ctx.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw Error('storage unavailable')}}));
    await p.reload();await wait(p);assert.equal(await locale(p),'en');await click('zh');
    assert.equal(await locale(p),'zh-CN');
    await p.reload();await wait(p);assert.equal(await locale(p),'en');
    assert.deepEqual(errors,[]);
    console.log(channel,b.version(),'PASS · offline file, two languages, keyboard, sizes, import, errors, undo, two formats, storage, no HTTP');
  }finally{await b.close()}
}
(async()=>{
  console.log('Artifacts',out);
  for(const channel of ['msedge','chrome'])await run(channel);
})().catch(e=>{console.error(e);process.exitCode=1});
