const {test} = require('node:test'), assert = require('node:assert/strict');
const P = require('../src/project.js');
test('project names are safe, case sensitive, unique, and text-only',()=>{
  for (const name of ['index.html','src/main.js','a_b-c.svg','README.md']) assert.ok(P.validName(name),name);
  for (const name of ['../a.js','/a.js','a//b.js','a/./b.js','a\\b.js','x.png','x y.md','https://x.js','']) assert.ok(!P.validName(name),name);
  const p = P.add(P.starter(),'INDEX.html'); assert.equal(p.files.length,4);
  assert.throws(()=>P.add(p,'index.html'),/unique/); assert.throws(()=>P.validate({files:[{name:'a.md',text:1}]}),/text/);
});
test('entry fallbacks, first-class Markdown, starters and last-page protection',()=>{
  assert.equal(P.starter('markdown').entry,'index.md'); assert.equal(P.starter('site').files.length,3);
  for (const kind of ['blank','markdown','site','default']) assert.ok(P.validate(P.starter(kind)));
  const p = P.validate({files:[{name:'z.md',text:''},{name:'README.md',text:''},{name:'second.html',text:''}]}); assert.equal(p.entry,'README.md');
  const renamed = P.rename(p,'README.md','readme.md'); assert.equal(renamed.entry,'readme.md');
  assert.equal(P.remove(renamed,'readme.md').entry,'second.html');
  assert.throws(()=>P.remove(P.starter(),'index.html'),/at least one/);
  assert.throws(()=>P.rename(p,'z.md','../bad.md'),/relative/);
});
test('size and file count limits apply to UTF-8 bytes',()=>{
  assert.throws(()=>P.validate({files:Array.from({length:51},(_,i)=>({name:i+'.md',text:''}))}),/1–50/);
  assert.throws(()=>P.single('é'.repeat(3*1024*1024)),/5 MiB/);
  assert.equal(P.LIMITS,'50 text files and 5 MiB');
});
test('importing files applies the same limits, before it reads them',async()=>{
  globalThis.Project = P; require('../src/export.js');
  const unread = size=>({name:'a.md',size,arrayBuffer(){throw Error('read');}});
  try {
    await assert.rejects(Export.importFiles(Array(P.MAX_FILES+1).fill(unread(1)),P.starter()),/^Error: Import at most 50 text files and 5 MiB\.$/);
    await assert.rejects(Export.importFiles([unread(P.MAX_BYTES+1)],P.starter()),/Import at most/);
    await assert.rejects(Export.importFiles([unread(P.MAX_BYTES)],P.starter()),/^Error: read$/);
  } finally { delete globalThis.Project; delete globalThis.Export; }
});
test('the saved envelope has the same limit as the files in it',async()=>{
  const {config} = await import('../src/fragment-config.mjs');
  assert.equal(config.maxBytes,P.MAX_BYTES);
});
test('references resolve from nested pages without crossing the project root',()=>{
  assert.equal(P.resolve('docs/index.md','../images/a.svg#one'),'images/a.svg');
  assert.equal(P.resolve('docs/index.md','./about.md?x=1'),'docs/about.md');
  for (const ref of ['../../x.md','https://example.com','//cdn/a.js','#section','data:text/plain,hi','%xx.md']) assert.equal(P.resolve('index.md',ref),null);
});
test('each file type is described once, and every part of the app reads that table',()=>{
  const fs=require('node:fs'),read=name=>fs.readFileSync(require('node:path').join(__dirname,'../src',name),'utf8');
  for(const [extension,type] of Object.entries(P.TYPES)) {
    assert.ok(P.validName('a.'+extension)); assert.equal(P.typeOf('dir.x/A.'+extension.toUpperCase()),type);
    assert.ok(type.mime&&type.mode); assert.ok(fs.existsSync(require('node:path').join(__dirname,'../ace/mode-'+type.mode+'.js')),extension+' has an editor mode');
  }
  for(const name of ['a.png','a','a.','.constructor','a.constructor','html','a.html/b']) assert.equal(P.typeOf(name),undefined,name);
  for(const file of ['app.js','bundler.js','preview-runtime.js','fragment-config.mjs']) assert.doesNotMatch(read(file),/html\?|\\\.md|image\/svg|'markdown'/,file);
});
