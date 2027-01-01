/* Every message between the editor, the preview host and the page being previewed, and the one check they all make. */
(() => {
'use strict';
// This function is also serialized into each preview. Keep it independent of everything outside it.
function protocol() {
  const MAX_HTML = 64 * 1024 * 1024;
  const text = (max, cut = false) => value => typeof value !== 'string' ? undefined : value.length <= max ? value : cut ? value.slice(0,max) : undefined;
  const levels = ['log','info','warn','error','debug','table','dir'];
  // Plain JSON only: whatever else structured clone can carry stops here.
  const args = value => {
    if (!Array.isArray(value) || value.length > 100) return undefined;
    try { const json = JSON.stringify(value); return json.length <= 100000 ? JSON.parse(json) : undefined; } catch (_) { return undefined; }
  };
  const line = value => Number.isInteger(value) && value > 0 && value < 1000000 ? value : undefined;
  // `from` sends the message. Each field's check returns the value to use, or undefined when it does not fit.
  // A message without a fitting `fields` value is refused; an `optional` value that does not fit is left out.
  const MESSAGES = {
    'host-ready': { from:'host' },
    render: { from:'editor', fields:{html:text(MAX_HTML)} },
    eval: { from:'editor', fields:{expression:text(10000)} },
    console: { from:'page', fields:{level:value => levels.includes(value) ? value : undefined,args}, optional:{file:text(240),line} },
    navigate: { from:'page', fields:{page:text(240)}, optional:{hash:text(1000,true)} },
    title: { from:'page', fields:{title:text(200,true)} },
    ready: { from:'page' },
    clear: { from:'page' }
  };
  // The message rebuilt from its known fields, or null when it is not one `from` may send in this render.
  function read(data, token, from) {
    if (!data || typeof data !== 'object' || data.channel !== 'pages-online' || typeof token !== 'string' || data.token !== token) return null;
    const rule = typeof data.type === 'string' && Object.hasOwn(MESSAGES,data.type) ? MESSAGES[data.type] : null;
    if (!rule || rule.from !== from) return null;
    const message = { channel:'pages-online',token,type:data.type };
    const take = (name,check) => { const value = Object.hasOwn(data,name) ? check(data[name]) : undefined; if (value !== undefined) message[name] = value; return value !== undefined; };
    for (const [name,check] of Object.entries(rule.fields || {})) if (!take(name,check)) return null;
    for (const [name,check] of Object.entries(rule.optional || {})) take(name,check);
    return message;
  }
  const make = (token,type,detail = {}) => ({ channel:'pages-online',token,type,...detail });
  return { MAX_HTML, LEVELS:levels, MESSAGES, read, make };
}
const PreviewProtocol = { ...protocol(), source:`(${protocol.toString()})()` };
if (typeof module !== 'undefined') module.exports = PreviewProtocol; else globalThis.PreviewProtocol = PreviewProtocol;
})();
