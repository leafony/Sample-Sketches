import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const html = fs.readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const leafonySource = fs.readFileSync(new URL('./leafony.js', import.meta.url), 'utf8');
const appSource = fs.readFileSync(new URL('./app.js', import.meta.url), 'utf8');
function harness(options = {}) {
  const elements = new Map();
  for (const match of html.matchAll(/<([\w-]+)\b([^>]*\bid="([^"]+)"[^>]*)>/g)) {
    const [, tag, attrs, id] = match;
    assert.ok(!elements.has(id), `duplicate ID ${id}`);
    const classes = new Set();
    elements.set(id, { id, tagName: tag.toUpperCase(), value: id === 'languageSelect' ? 'ja' : '',
      hidden: /\bhidden\b/.test(attrs), disabled: /\bdisabled\b/.test(attrs), textContent: '', innerText: '', style: {},
      classList: { add: x => classes.add(x), remove: x => classes.delete(x), toggle(x, force) { if (force) classes.add(x); else classes.delete(x); }, contains: x => classes.has(x) },
      listeners: {}, addEventListener(type, fn) { (this.listeners[type] ||= []).push(fn); },
      async fire(type) { for (const fn of this.listeners[type] || []) await fn({ target: this }); for (let i = 0; i < 8; i++) await Promise.resolve(); }, click() { return this.fire('click'); },
    });
  }
  const timers = new Map(); let time = 0, timerId = 0;
  const writes = [], chartLoads = [], requests = [];
  let currentDevice, notification, releaseService, releaseAvailability, scans = 0, wakeLocks = 0;
  const notify = bytes => notification({ target: { value: new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength) } });
  const bluetooth = {
    async getAvailability() { if (options.delayAvailability) await new Promise(resolve => { releaseAvailability = resolve; }); return options.availability !== false; },
    async requestDevice(filter) {
      requests.push(filter);
      if (options.cancel) throw Object.assign(new Error('cancelled'), { name: 'NotFoundError' });
      const listeners = {};
      currentDevice = { name: 'Leaf_A', id: 'mock', addEventListener(name, fn) { listeners[name] = fn; },
        gatt: { connected: false, async connect() { this.connected = true; return server; }, disconnect() { if (!this.connected) return; this.connected = false; listeners.gattserverdisconnected?.({}); } } };
      return currentDevice;
    },
    addEventListener() {},
    async requestLEScan() { if (options.scanCancel) throw Object.assign(new Error('cancelled'), { name: 'NotAllowedError' }); scans++; return { active: true, stop() { scans--; } }; },
  };
  const read = { async startNotifications() {}, addEventListener(_, fn) { notification = fn; } };
  const write = { async writeValue(bytes) { if (options.writeFailure) throw new Error('write failed'); writes.push(new TextDecoder().decode(bytes)); } };
  const server = { async getPrimaryService(uuid) { if (options.serviceFailure) throw new Error('service unavailable'); assert.equal(uuid, '442f1570-8a00-9a28-cbe1-e1d4212d53eb'); if (options.delayService) await new Promise(resolve => { releaseService = resolve; }); return { async getCharacteristic(id) { if (id === '442f1571-8a00-9a28-cbe1-e1d4212d53eb') return read; assert.equal(id, '442f1572-8a00-9a28-cbe1-e1d4212d53eb'); return write; } }; } };
  const context = vm.createContext({
    console: { log() {}, error() {} }, navigator: { platform: 'MacIntel', userAgent: 'Mock browser', ...(options.unsupported ? {} : { bluetooth }) },
    document: { documentElement: { lang: 'ja' }, getElementById: id => elements.get(id) || null, querySelectorAll: selector => selector.startsWith('#') ? [elements.get(selector.slice(1))].filter(Boolean) : [] },
    window: { isSecureContext: !options.insecure, confirm: () => true, URL: { createObjectURL: () => 'blob:mock', revokeObjectURL() {} } },
    localStorage: { getItem() { if (options.storageDenied) throw new Error('denied'); return null; }, setItem() {} },
    NoSleep: class { async enable() { wakeLocks++; } disable() { wakeLocks--; } },
    c3: { generate() { return { load(data) { chartLoads.push(data); }, resize() {}, destroy() {} }; } },
    axios: { get() { throw new Error('No network allowed in tests'); } },
    setTimeout(fn, delay) { timers.set(++timerId, { fn, at: time + delay }); return timerId; }, clearTimeout(id) { timers.delete(id); },
    TextDecoder, TextEncoder, Uint8Array, Uint32Array, DataView, Date, Blob,
  });
  vm.runInContext(leafonySource, context, { filename: 'leafony.js' });
  vm.runInContext(appSource, context, { filename: 'app.js' });
  const el = id => elements.get(id);
  return { context, el, writes, requests, chartLoads, load: () => context.window.onload(), notifyText: text => notify(new TextEncoder().encode(text)),
    async tick(ms) { const target = time + ms; let count = 0; while (true) { const next = [...timers].filter(([, t]) => t.at <= target).sort((a, b) => a[1].at - b[1].at)[0]; if (!next) break; assert.ok(++count < 200, 'timer loop'); time = next[1].at; timers.delete(next[0]); await next[1].fn(); await Promise.resolve(); } time = target; },
    drop: () => currentDevice.gatt.disconnect(), completeService: () => releaseService(), completeAvailability: () => releaseAvailability(), get scanCount() { return scans; }, get wakeLocks() { return wakeLocks; },
    notifySample() { const bytes = new Uint8Array(12); bytes[0] = 25; bytes[2] = 50; bytes[4] = 1; bytes[5] = 244; bytes[6] = 3; new DataView(bytes.buffer).setUint32(8, Math.floor(Date.now() / 1000) - 1, true); notify(bytes); },
    async connect() { await el('ble-connect-button').fire('click'); await this.tick(1500); await this.tick(1500); this.notifyText('1.3.0'); },
  };
}

test('unsupported and insecure environments give guidance without throwing or enabling controls', async () => {
  for (const options of [{ unsupported: true }, { insecure: true }]) {
    const h = harness(options); await h.load(); assert.match(h.el('connection-status').textContent, /接続できません/); assert.equal(h.el('ble-connect-button').disabled, true); assert.equal(h.el('ble-get-button').disabled, true); assert.equal(h.el('button-download').disabled, true); assert.equal(h.el('data-results').hidden, true);
  }
});
test('unavailable adapter and blocked storage do not crash startup', async () => {
  const h = harness({ availability: false, storageDenied: true }); await h.load(); assert.match(h.el('alertMessage').textContent, /Bluetooth設定/); assert.equal(h.el('ble-connect-button').disabled, false);
});
test('cancelled chooser can be retried and never shows connected', async () => {
  const h = harness({ cancel: true }); await h.load(); await h.el('ble-connect-button').fire('click'); assert.match(h.el('connection-message').textContent, /キャンセル/); assert.equal(h.el('ble-connect-button').disabled, false); assert.equal(h.el('ble-connect-button').hidden, false); assert.equal(h.el('ble-get-button').disabled, true); assert.equal(h.writes.length, 0);
});
test('GATT service failure reaches the UI instead of leaving Connecting stuck', async () => {
  const h = harness({ serviceFailure: true }); await h.load(); await h.el('ble-connect-button').fire('click'); assert.equal(h.el('ble-connect-button').disabled, false); assert.equal(h.el('ble-connect-button').hidden, false); assert.match(h.el('alertMessage').textContent, /接続できません/); assert.equal(h.el('ble-get-button').disabled, true);
});
test('disconnect during setup cancels delayed clock/version work', async () => {
  const h = harness(); await h.load(); await h.el('ble-connect-button').fire('click'); h.drop(); await h.tick(10000); assert.equal(h.writes.length, 0); assert.equal(h.el('ble-connect-button').hidden, false); assert.equal(h.el('check-sleep-button').disabled, true);
});
test('connect → interval → disconnect → reconnect → Get Data enables actual graphs and CSV', async () => {
  const h = harness(); await h.load(); await h.connect(); assert.match(h.writes[0], /^setTime \d+$/); assert.equal(h.writes[1], 'version'); assert.equal(h.requests[0].filters[0].namePrefix, 'Leaf_');
  await h.el('check-sleep-button').fire('click'); assert.equal(h.writes.at(-1), 'getSleep'); h.notifyText('60'); assert.equal(h.el('measurement-interval').textContent, '60 秒');
  await h.el('ble-disconnect-button').fire('click'); assert.match(h.el('connection-status').textContent, /記録を待っています/); assert.equal(h.el('ble-get-button').disabled, true);
  await h.connect(); await h.el('ble-get-button').fire('click'); assert.equal(h.writes.at(-1), 'getData'); assert.equal(h.el('ble-get-button').disabled, true); h.notifySample(); h.notifyText('finish');
  assert.equal(h.chartLoads.length, 3); assert.equal(h.el('data-results').hidden, false); assert.equal(h.el('data-empty').hidden, true); assert.equal(h.el('button-download').disabled, false); assert.match(h.el('connection-status').textContent, /読み取り完了/); assert.match(h.el('text-get-data-status').innerText, /1件/); assert.equal(h.el('ble-connect-button').hidden, false);
});
test('empty transfer gives a next step, not a fake zero graph or CSV', async () => {
  const h = harness(); await h.load(); await h.connect(); await h.el('ble-get-button').fire('click'); h.notifyText('finish'); assert.match(h.el('text-get-data-status').innerText, /表示できる記録がありません/); assert.equal(h.el('data-results').hidden, true); assert.equal(h.el('button-download').disabled, true);
});
test('interrupted transfer and response timeout recover to reconnect', async () => {
  for (const timeout of [false, true]) { const h = harness(); await h.load(); await h.connect(); await h.el('ble-get-button').fire('click'); if (timeout) await h.tick(30000); else h.drop(); assert.equal(h.el('ble-connect-button').disabled, false); assert.equal(h.el('ble-connect-button').hidden, false); assert.equal(h.el('button-download').disabled, true); assert.equal(h.el('ble-get-button').disabled, true); }
});
test('cancelled scan never claims scanning or holds a wake lock', async () => {
  const h = harness({ scanCancel: true }); await h.load(); await h.el('ble-lescan-button').fire('click'); assert.equal(h.el('ble-lestop-button').hidden, true); assert.equal(h.el('ble-connect-button').disabled, false); assert.equal(h.scanCount, 0); assert.equal(h.wakeLocks, 0);
});
test('invalid interval cannot send an out-of-range command', async () => {
  const h = harness(); await h.load(); await h.connect(); for (const value of ['59', '65536', '60.5', '-60', 'abc']) { h.el('sleep-text-input').value = value; await h.el('sleep-text-input').fire('input'); assert.equal(h.el('submit-sleep-button').disabled, true); await h.el('submit-sleep-button').fire('click'); } assert.deepEqual(h.writes.filter(x => x.startsWith('setSleep')), []);
});

test('disconnect while GATT service promise is pending cannot revive a ready state', async () => {
  const h = harness({ delayService: true }); await h.load();
  const connection = h.el('ble-connect-button').fire('click');
  for (let i = 0; i < 8; i++) await Promise.resolve();
  h.drop(); h.completeService(); await connection; await h.tick(10000);
  assert.equal(h.el('ble-connect-button').hidden, false);
  assert.equal(h.el('ble-connect-button').disabled, false);
  assert.equal(h.el('ble-disconnect-button').disabled, true);
  assert.equal(h.el('check-sleep-button').disabled, true);
  assert.equal(h.writes.length, 0);
});

test('clock write failure restores connection controls without showing ready', async () => {
  const h = harness({ writeFailure: true }); await h.load();
  await h.el('ble-connect-button').fire('click'); await h.tick(1500);
  assert.equal(h.el('ble-connect-button').hidden, false);
  assert.equal(h.el('ble-connect-button').disabled, false);
  assert.equal(h.el('ble-get-button').disabled, true);
  assert.match(h.el('alertMessage').textContent, /送信できません/);
});

test('a slow availability response cannot lose callbacks for an early Connect click', async () => {
  const h = harness({ delayAvailability: true }); const loading = h.load();
  await h.connect();
  assert.match(h.el('connection-status').textContent, /接続済み/);
  assert.equal(h.el('check-sleep-button').disabled, false);
  h.completeAvailability(); await loading;
  assert.equal(h.el('ble-get-button').disabled, false);
});
