/* Trusted relay only: user HTML is assigned exclusively to the opaque child frame. */
(() => {
'use strict';
const token = new URLSearchParams(location.search).get('render');
if (parent === self || !/^[a-f0-9-]{36}$/.test(token || '')) return;
const frame = document.getElementById('preview-content');
let rendered = false, editorOrigin = null;
addEventListener('message', event => {
  if (event.source === parent) {
    if (!/^https?:\/\//.test(event.origin)) return;
    const message = PreviewProtocol.read(event.data,token,'editor');
    if (message?.type === 'render' && !rendered) {
      rendered = true; editorOrigin = event.origin;
      frame.srcdoc = message.html;
    } else if (message?.type === 'eval' && rendered && event.origin === editorOrigin) frame.contentWindow.postMessage(message,'*');
  } else if (rendered && event.source === frame.contentWindow && event.origin === 'null') {
    const message = PreviewProtocol.read(event.data,token,'page');
    if (message) parent.postMessage(message,editorOrigin);
  }
});
parent.postMessage(PreviewProtocol.make(token,'host-ready'),'*');
})();
