const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const P=require('../src/preview-protocol.js');
const token='0f8fad5b-d9cb-469f-a165-70867728950e',msg=(type,detail)=>P.make(token,type,detail);
const good={'host-ready':{},render:{html:'<p>'},eval:{expression:'1+1'},console:{level:'log',args:['a']},navigate:{page:'a.html'},title:{title:'T'},ready:{},clear:{}};
test('each message is accepted only from its own sender, in its own render',()=>{
  assert.deepEqual(Object.keys(good).sort(),Object.keys(P.MESSAGES).sort());
  for(const [type,detail] of Object.entries(good)) for(const from of ['editor','host','page']) {
    const expected=P.MESSAGES[type].from===from?{channel:'pages-online',token,type,...detail}:null;
    assert.deepEqual(P.read(msg(type,detail),token,from),expected,type+' from '+from);
    assert.equal(P.read({...msg(type,detail),token:'other'},token,from),null);
    assert.equal(P.read({...msg(type,detail),channel:'other'},token,from),null);
  }
  for(const bad of [null,undefined,'x',5,[],{},msg('constructor'),msg('__proto__'),msg(['ready']),{...msg('ready'),token:undefined}]) assert.equal(P.read(bad,token,'page'),null);
  assert.equal(P.read({channel:'pages-online',type:'ready'},undefined,'page'),null,'no token never matches no token');
});
test('limits and unknown fields',()=>{
  const read=(type,detail,from='page')=>P.read(msg(type,detail),token,from);
  assert.ok(read('eval',{expression:'x'.repeat(10000)},'editor'));assert.equal(read('eval',{expression:'x'.repeat(10001)},'editor'),null);
  assert.equal(read('render',{html:5},'editor'),null);
  assert.equal(read('title',{title:'x'.repeat(300)}).title.length,200);assert.equal(read('navigate',{page:'a.html',hash:'#'.repeat(2000)}).hash.length,1000);
  assert.equal(read('navigate',{}),null);assert.equal(read('navigate',{page:'a.html',hash:{}}).hash,undefined);
  assert.equal(read('console',{level:'trace',args:[]}),null);assert.equal(read('console',{level:'log',args:Array(101).fill(0)}),null);
  assert.ok(read('console',{level:'log',args:['x'.repeat(99996)]}));assert.equal(read('console',{level:'log',args:['x'.repeat(99997)]}),null);
  const loop=[];loop.push(loop);assert.equal(read('console',{level:'log',args:loop}),null);
  assert.deepEqual(read('console',{level:'log',args:[new Map([[1,2]]),undefined],file:'a.js',line:1.5,extra:1}),{channel:'pages-online',token,type:'console',level:'log',args:[{},null],file:'a.js'});
  assert.equal('extra' in read('ready',{extra:1}),false);
});
test('the copy sent into a preview is the same check, and nobody keeps a copy of the rules',()=>{
  const copy=(0,eval)(P.source);assert.deepEqual(copy.read(msg('title',{title:'x'.repeat(300)}),token,'page'),P.read(msg('title',{title:'x'.repeat(300)}),token,'page'));
  assert.doesNotMatch(P.source,/<\/script/i);
  for(const file of ['preview.js','preview-host.js','preview-runtime.js','bundler.js','app.js']) assert.doesNotMatch(fs.readFileSync(path.join(__dirname,'../src',file),'utf8'),/pages-online'|1024 \* 1024|'debug'/,file);
});
