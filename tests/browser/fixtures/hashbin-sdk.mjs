// Test-only SDK surface. Never loaded by the shipped app.
const encode = bytes => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
async function cid(text) {
  const bytes = new TextEncoder().encode(text), size = new Uint8Array(6);
  new DataView(size.buffer).setUint32(2, bytes.length);
  return encode(size) + encode(bytes.length <= 64 ? bytes : new Uint8Array(await crypto.subtle.digest('SHA-512', bytes)));
}
export class HashBinClient {
  constructor(config) { this.config = config; }
  // Mirrors the real SDK: tests choose approval, cancellation or a blocked popup (redirect).
  publish(content, { clientState }) {
    const outcome = localStorage.getItem('pagesonline:test:publish') || 'approve';
    return cid(content).then(saved => {
      if (outcome === 'cancel') throw new Error('access_denied');
      if (outcome.startsWith('redirect')) {
        sessionStorage.setItem('pagesonline:test:transaction', JSON.stringify({ clientState }));
        // Approval is on another page, so coming back always loads the app again.
        location.href = new URL('./tests/browser/fixtures/approval.html',location.href).href + '#' + (outcome === 'redirect-cancel' ? 'error=access_denied' : 'cid=' + saved);
        return { redirected: true };
      }
      return { cid: saved };
    });
  }
  async handlePublishCallback({ hash }) {
    const params = new URLSearchParams(hash.slice(1)), saved = JSON.parse(sessionStorage.getItem('pagesonline:test:transaction'));
    sessionStorage.removeItem('pagesonline:test:transaction');
    if (sessionStorage.getItem('pagesonline:test:delay-callback')) {
      sessionStorage.removeItem('pagesonline:test:delay-callback');
      await new Promise(resolve => { globalThis.finishPublishCallback = resolve; });
    }
    if (params.has('error')) throw Object.assign(new Error(params.get('error')), { clientState: saved.clientState });
    return { cid: params.get('cid'), clientState: saved.clientState };
  }
  async disconnect() { localStorage.removeItem('hashbin:tokens:' + this.config.clientId); localStorage.setItem('pagesonline:test:revoked', 'yes'); }
}
// The released module also exposes this browser global for SRI script loading.
globalThis.hashbin = { HashBinClient };
