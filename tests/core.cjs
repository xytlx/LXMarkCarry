const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const {deflateSync,crc32} = require('node:zlib');
const html = fs.readFileSync(process.argv[2] || path.join(__dirname,'../LXMarkCarry.html'),'utf8');
const api = require('node:vm').runInNewContext(html.match(/<script id="core">([\s\S]*?)<\/script>/)[1]+'\nMC',{TextEncoder,TextDecoder,btoa,atob,Uint8Array,DataView});
const enc = new TextEncoder();
function png(i){
  function chunk(id, data){
    let b=Buffer.alloc(data.length+12);
    b.writeUInt32BE(data.length); b.write(id,4); b.set(data,8);
    b.writeUInt32BE(crc32(b.subarray(4,-4)),b.length-4);
    return b;
  }
  return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',Buffer.from('00000001000000010802000000','hex')),chunk('IDAT',deflateSync(Buffer.from([0,i,0,0]))),chunk('IEND',[])]);
}
function unzip(input){
  const b=Buffer.from(input), files=[];
  let p=0;
  while(b.readUInt32LE(p)===0x04034b50){
    assert.equal(b.readUInt16LE(p+8),0);
    const n=b.readUInt16LE(p+26), path=b.toString('utf8',p+30,p+30+n);
    const end=p+30+n+b.readUInt32LE(p+18),bytes=b.subarray(p+30+n,end);
    assert.equal(crc32(bytes),b.readUInt32LE(p+14));
    assert.doesNotMatch(path,/(?:^\/|\\|:|\.\.)/);
    files.push({path,bytes}); p=end;
  }
  assert.equal(b.readUInt32LE(p),0x02014b50);
  assert.equal(b.readUInt32LE(b.length-22),0x06054b50);
  assert.equal(b.readUInt16LE(b.length-12),files.length);
  return files;
}
function read(text,files=[],doc='draft.md'){return api.inspect(text,doc,files,async()=>true)}
test('inline, references, literals and exact changes',async()=>{
  const literal='```md\n![x](fake)\n```\n~~~\n![y](fake)\n~~~\n`![z](fake)` \\![a](fake)\n    ![b](fake)\n';
  const t=literal+'![p](<图 A(1).png> "title") ![q][X] ![x][] ![X]\n[x]: 图%20A(1).png "cap"\n[unused]: no.png';
  const a=await read(t,[{path:'图 A(1).png',bytes:png(3)}]);
  assert.equal(a.items.length,4);assert.ok(a.items[1].repeat);
  assert.equal(a.items[0].line,9);
  assert.equal(a.pack,t.replace('图 A(1).png',a.items[0].uri).replace('图%20A(1).png',a.items[0].uri));
});
test('no basename guessing, out-of-root escape, SVG, scripts or invalid bytes',async()=>{
  const files=['a/v.png','b/v.png','v.svg','bad.png','c.png','c.png'].map(path=>({path,bytes:path==='bad.png'?enc.encode('bad'):png(1)}));
  const targets=['v.png','z.png','%2E%2E/secret','/v.png','C:\\v.png','javascript:evil','file:///bad','https://example.invalid/a','//example.invalid','data:text/html;base64,QQ==','bad.png','c.png','a/v.png','b/v.png','v.svg','data:image/png;base64,xxx','%zz'];
  const r=await read(targets.map(x=>'![]('+x+')').join('\n')+'\n![t][lost]',files);
  assert.deepEqual(Array.from(r.items,i=>i.status),['ambiguous','missing','outside','outside','outside','outside','outside','remote','remote','invalid','invalid','ambiguous','local','local','invalid','invalid','invalid','missing']);
  assert.ok(r.items[12].sameName && r.items[13].sameName);
  assert.equal(r.pack,null);assert.equal(r.zip,null);
});
test('network and code stay untouched, copies retain BOM, CRLF and titles',async()=>{
  let s='\ufeff![a](https://example.invalid/1)\r\n`![a](no)` ![p](1.png \'ok\')\r\n';
  let r=await read(s,[{path:'1.png',bytes:png(9)}]);
  assert.equal(r.pack,s.replace('1.png',r.items[1].uri));
  assert.equal((await read('nothing')).pack,null);
});
const stories=[
  '晨光擦过东坡。','河滩露出细小的砾石。','山影向湖心移动。','松林间还留着积雪。',
  '近岸有一线薄冰。','溪流拐进山谷。','北峰的雾散开了。','旧石桥横跨水面。',
  '一只鹭落在浅滩上。','驿道转向山口。','风吹起了草坡的波纹。','倒影在雨中消失。',
  '傍晚云层变得低垂。','山口的石阶很窄。','月亮从树梢升起。','浅色岩层沿坡出露。',
  '湖岸小径绕过石壁。','林下的苔藓挂着水珠。','石阶尽头有一片草地。','最后一束光照到营地。'
];
test('20 manuscripts → portable → fresh directory ZIP → identical portable',async()=>{
  for(let i=0;i<20;i++){
    let s='# '+stories[i]+'\n![one](../图 '+i+'/q.png) ![two][Art]\n![again](../图%20'+i+'/q.png)\n[art]: <b/q.png> "B"';
    const src=[{path:'图 '+i+'/q.png',bytes:png(i)},{path:'notes/b/q.png',bytes:png(i+20)}];
    const a=await read(s,src,'notes/山.md');
    assert.ok(a.pack);assert.equal(a.pack.match(/data:image\/png;base64/g).length,3);
    const b=await read(a.pack,[],'山.md');
    assert.ok(b.items.every(x=>x.status==='embedded'));
    const files=unzip(b.zip);
    assert.equal(files.length,3);
    assert.deepEqual(files.slice(1).map(f=>f.bytes),src.map(f=>f.bytes));
    const c=await read(files[0].bytes.toString(),files.slice(1),files[0].path);
    assert.equal(c.pack,a.pack);
  }
});

test('boundaries and duplicate reference definitions',async()=>{
  const files=['a.png','b.png'].map((path,i)=>({path,bytes:png(i)}));
  const r=await read('![x][id]\n[ID]: a.png\n[id]: b.png',files);
  assert.equal(r.items[0].status,'ambiguous');
  assert.equal(r.pack,null);
  await assert.rejects(read('![](a.png)\n'.repeat(401),files),/limit/);
  const tooBig=await read('![](a.png)',[{path:'a.png',size:17*1024**2}]);
  assert.equal(tooBig.items[0].status,'tooLarge');
  const failed=await api.inspect('![](a.png)','a.md',files,async()=>false);
  assert.equal(failed.pack,null);
  assert.equal(api.stem('x/CON.md'),'document');
});
test('multiline code, literal backtick and quoted fenced examples',async()=>{
  const raw='> `'+'``md\n> ![hidden](x.png)\n> ```\n``hi\n![also hidden](x.png)``\nA lone ` then ![real](visible.png)';
  const r=await read(raw,[{path:'visible.png',bytes:png(1)}]);
  assert.deepEqual(Array.from(r.items,x=>x.alt),['real']);
});
test('spaces and Unicode with URL encoding, escaped punctuation and normalized names',async()=>{
  const f=[{path:'咖啡 é(2).png',bytes:png(5)}];
  const r=await read('![](咖啡%20e%CC%81\\(2\\).png) ![](<咖啡 é(2).png>)',f);
  assert.ok(r.pack);assert.ok(r.items[1].repeat);
});
test('mixed image encodings, malformed data and stable UTF-8 ZIP',async()=>{
  const buf=png(1);
  const bad=await read('![](data:image/jpeg;base64,'+buf.toString('base64')+')');
  assert.equal(bad.items[0].status,'invalid');
  const good=await read('![](x.png)',[{path:'x.png',bytes:buf}],'云雾.md');
  assert.equal(unzip(good.zip)[0].path,'云雾.md');
});
