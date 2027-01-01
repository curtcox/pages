(() => {
'use strict';
class Preview {
  constructor({ iframe, getProject, onConsole, onClear, onTitle, onReady, onNavigate }) {
    Object.assign(this,{iframe,getProject,onConsole,onClear,onTitle,onReady,onNavigate}); this.history = [];
    const configured = document.querySelector('meta[name="pages-preview-url"]')?.content || './preview.html';
    this.url = new URL(configured, location.href);
    this.localURL = new URL('./preview.html', location.href);
    this.activeURL = this.url;
    if (this.url.protocol !== 'https:' && !(this.url.protocol === 'http:' && ['localhost','127.0.0.1','[::1]'].includes(this.url.hostname))) throw Error('Preview host must use HTTPS.');
    window.addEventListener('message',event => this.message(event));
  }
  render(page = this.page || this.getProject().entry,hash = '') {
    const project = this.getProject();
    if (!project.files.some(f=>f.name === page && Project.isPage(f.name))) page = project.entry;
    this.page = page; this.token = crypto.randomUUID(); this.onNavigate?.(page,this.history.length > 0);
    const html = Bundler.build(project,page,{token:this.token,hash}).html;
    if (html.length > PreviewProtocol.MAX_HTML) throw Error('The bundled preview exceeds 64 MiB. Reduce the project size.');
    clearTimeout(this.hostTimer);
    this.pending = html;
    this.hostTimer = setTimeout(() => {
      if (this.pending === null) return;
      this.pending = null;
      this.onConsole?.({level:'error',args:['The preview host did not respond. Check its URL, connection and frame-src policy, then run again.']});
      this.onReady?.();
    }, 10000);
    // Offline uses the packaged trusted host; user code remains in its opaque child.
    this.activeURL = navigator.onLine === false ? this.localURL : this.url;
    const url = new URL(this.activeURL);
    // A query change makes a full navigation; a fragment change would reuse the old host.
    url.searchParams.set('render', this.token);
    this.iframe.src = url.href;
  }
  navigate(page,hash = '') { if (this.page) this.history.push(this.page); this.render(page,hash); }
  back() { const page = this.history.pop(); if (page) this.render(page); }
  stop() { clearTimeout(this.hostTimer); this.pending=null; this.token=crypto.randomUUID(); this.iframe.src='about:blank'; }
  reset() { this.history = []; this.page = null; }
  post(type,detail) { this.iframe.contentWindow.postMessage(PreviewProtocol.make(this.token,type,detail),this.activeURL.origin); }
  eval(expression) { this.post('eval',{expression}); }
  message(event) {
    if (event.source !== this.iframe.contentWindow || event.origin !== this.activeURL.origin) return;
    // The host relays the page's messages, so they are checked as the page's here too.
    const d = PreviewProtocol.read(event.data,this.token,'host') || PreviewProtocol.read(event.data,this.token,'page');
    const file = name => this.getProject().files.some(f=>f.name === name);
    if (d?.type === 'host-ready' && typeof this.pending === 'string') {
      clearTimeout(this.hostTimer);
      const html = this.pending; this.pending = null;
      this.post('render',{html});
    } else if (d?.type === 'console') this.onConsole?.({...(d.line && file(d.file) ? {file:d.file,line:d.line} : {}),level:d.level,args:d.args});
    else if (d?.type === 'navigate' && file(d.page) && Project.isPage(d.page)) this.navigate(d.page,d.hash || '');
    else if (d?.type === 'title') this.onTitle?.(d.title);
    else if (d?.type === 'ready') this.onReady?.();
    else if (d?.type === 'clear') this.onClear?.();
  }
}
globalThis.Preview = Preview;
})();
