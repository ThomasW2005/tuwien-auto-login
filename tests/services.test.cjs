const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
function fixture(url, {loggedIn = false, loading = false, link, userLinks = [], response = {ok: true}, fail = false} = {}) {
  let now = 0, requests = [];
  const ctx = vm.createContext({URL, AbortController, WeakSet,
    Date: {now: () => now}, location: {href: url},
    document: {body: null, querySelector: selector => selector === '.loading' ? loading : selector === 'a.toolLogin' ? link : loggedIn,
      querySelectorAll: selector => selector === 'a.js-test-user-area-login[href]' ? userLinks : link ? [link] : []},
    setTimeout: () => 1, clearTimeout() {},
    async fetch(url, options) { requests.push({url, options}); if (fail) throw Error('offline'); return response; }
  });
  vm.runInContext(fs.readFileSync('extension/core.js', 'utf8'), ctx);
  vm.runInContext(fs.readFileSync('extension/services.js', 'utf8'), ctx);
  return {step: ctx.TUServices.step, requests, advance: () => { now += 15 * 60 * 1000; }};
}
test('TUWEL refreshes authenticated tabs every 15 minutes without following SSO redirects', async () => {
  const f = fixture('https://tuwel.tuwien.ac.at/course/view.php?id=1', {loggedIn: true});
  await f.step(); assert.equal(f.requests.length, 0);
  f.advance(); await f.step(); await f.step(); assert.equal(f.requests.length, 1);
  assert.equal(f.requests[0].url, 'https://tuwel.tuwien.ac.at/my/');
  assert.equal(f.requests[0].options.method, 'HEAD');
  assert.equal(f.requests[0].options.redirect, 'manual');
  assert.equal(f.requests[0].options.credentials, 'same-origin');
  f.advance(); await f.step(); assert.equal(f.requests.length, 2);
});
test('keepalive skips anonymous, login, logout and other services', async () => {
  for (const [url, loggedIn] of [
    ['https://tuwel.tuwien.ac.at/', false],
    ['https://tuwel.tuwien.ac.at/login/index.php', true],
    ['https://tuwel.tuwien.ac.at/login/logout.php', true],
    ['https://tiss.tuwien.ac.at/', true]
  ]) { const f = fixture(url, {loggedIn}); f.advance(); await f.step(); assert.equal(f.requests.length, 0); }
});
test('expired sessions stop refreshing; network failures retry at the next interval', async () => {
  for (const response of [{type: 'opaqueredirect'}, {status: 401}, {status: 403}]) {
    const f = fixture('https://tuwel.tuwien.ac.at/', {loggedIn: true, response});
    f.advance(); await f.step(); f.advance(); await f.step(); assert.equal(f.requests.length, 1);
  }
  const f = fixture('https://tuwel.tuwien.ac.at/', {loggedIn: true, fail: true});
  f.advance(); await f.step(); f.advance(); await f.step(); assert.equal(f.requests.length, 2);
});
test('TISS loading pages wait; service login links are clicked only once and must be allowed', async () => {
  for (const url of ['https://tiss.tuwien.ac.at/', 'https://tuwel.tuwien.ac.at/login/index.php']) {
    let clicks = 0;
    const link = {href: 'https://idp.zid.tuwien.ac.at/login', textContent: 'TU Wien Login', getClientRects: () => [{}], click() { clicks++; }};
    const f = fixture(url, {link}); await f.step(); await f.step(); assert.equal(clicks, 1);
    const blocked = fixture(url, {link: {...link, href: 'https://evil.example/'}}); await blocked.step(); assert.equal(clicks, 1);
  }
  const f = fixture('https://tiss.tuwien.ac.at/', {loading: true});
  assert.equal(await f.step(), true);
});
test('TISS redesign clicks only the visible standard login once', async () => {
  const url = 'https://tiss.tuwien.ac.at/';
  const clicks = [];
  function anchor(name, path, visible = true) {
    const {href, pathname} = new URL(path, url);
    return {href, pathname, getClientRects: () => visible ? [{}] : [], click: () => clicks.push(name)};
  }
  const userLinks = [
    anchor('guest', '/admin/authentifizierung/gastaccount_login'),
    anchor('hidden', '/admin/authentifizierung', false),
    anchor('login', '/admin/authentifizierung')
  ];
  const f = fixture(url, {userLinks});
  await f.step();
  await f.step();
  assert.deepEqual(clicks, ['login']);
});
