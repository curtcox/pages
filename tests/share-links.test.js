const {test} = require('node:test'), assert = require('node:assert/strict');
const {ShareLinks:S,ShareClient} = require('../src/fragment-config.mjs'), P = require('../src/project.js'), LZ = require('../src/fragment-config.mjs').LZString;
const base = 'https://curtcox.github.io/pages/?example=hello#old';
for(const project of [P.starter(),P.starter('markdown'),P.starter('blank'),P.validate({files:[{name:'custom.md',text:'# Title'}]})]) test('share roundtrip: '+project.files.map(f=>f.name).join(','),()=>{
  for(const compress of [undefined,LZ.compressToEncodedURIComponent]) {
    const links = S.build({url:base,project,compress,view:true,run:false,page:'about.md'}), parsed = S.parse(links.long,LZ.decompressFromEncodedURIComponent);
    assert.deepEqual(parsed.project,project); assert.equal(parsed.view,true); assert.equal(parsed.run,false); assert.equal(parsed.page,project.files.some(f=>f.name==='about.md')?'about.md':null); assert.ok(!links.long.includes('example='));
  }
});
test('example, plain hash, invalid compression and page-only flags',()=>{
  assert.equal(S.parse(base).kind,'source'); assert.equal(S.parse('https://a/?example=hello&view&run=0').id,'hello');
  assert.equal(S.parse('https://a/#'+encodeURIComponent('# Hello')).project.entry,'index.md');
  assert.throws(()=>S.parse('https://a/?doc=invalid',()=>null),/decompressed/);
  assert.equal(S.parse('https://a/?view').view,true);
});
test('shortening accepts only is.gd HTTPS and returns the complete source link on failure',async()=>{
  const links = {long:'https://a/?doc=abc',fallback:'https://a/?doc=abc'};
  let client = new ShareClient({fetchLink:async()=>({ok:true,json:async()=>({contents:'https://is.gd/abc'})})}); assert.equal((await client.shorten(links)).url,'https://is.gd/abc');
  client = new ShareClient({fetchLink:async()=>({ok:true,json:async()=>({contents:'javascript:alert(1)'})})}); const result = await client.shorten(links); assert.equal(result.shortened,false); assert.equal(result.url,links.long);
  client = new ShareClient({timeout:5,fetchLink:()=>new Promise(()=>{})}); assert.equal((await client.shorten(links)).error.code,'timeout');
});
test('HashBin Publish returns are not parsed as projects',()=>{const parsed=S.parse('https://curtcox.github.io/pages/#hashbin_publish=abc&cid=x');assert.equal(parsed.kind,'publish');assert.equal(parsed.project,undefined);assert.equal(parsed.run,true);assert.equal(parsed.view,false);});
test('new links carry the document in the #v1. fragment, never in the query, at any size',()=>{
  const big = P.validate({files:[{name:'index.md',text:'# Big'},{name:'long.txt',text:Array.from({length:4000},(_,i)=>(i*2654435761%4294967296).toString(36)).join('\n')}]});
  for(const project of [P.starter(),P.single('# Hello'),big]) {
    const url = new URL(S.build({url:'https://pages.hashbin.page/?compressed=abc&doc=def',project}).long);
    assert.match(url.hash,/^#v1\./); assert.equal(url.search,''); assert.deepEqual(S.parse(url.href).project,project);
  }
});
