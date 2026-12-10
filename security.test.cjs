const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const {TextDecoder} = require('node:util');
const root = fs.existsSync(__dirname + '/admin.html') ? __dirname : require('node:path').resolve(__dirname, '..');
const html = fs.readFileSync(root + '/admin.html', 'utf8');
const source = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(m => m[1]).join('\n');
const live = JSON.parse(fs.readFileSync(root + '/konteineriai.json', 'utf8'));
function setup() {
  const elements = new Map(), calls = [], alerts = [], removed = [];
  function element(id) {
    if (!elements.has(id)) elements.set(id, {value:'', innerHTML:'', textContent:'', style:{}, disabled:false,
      classList:{add(){},remove(){},toggle(){}},addEventListener(){}});
    return elements.get(id);
  }
  const ctx = vm.createContext({document:{getElementById:element,querySelectorAll:()=>[]},
    window:{addEventListener(){}}, localStorage:{removeItem:k=>removed.push(k)},sessionStorage:{removeItem:k=>removed.push(k)},
    TextDecoder, Uint8Array, atob:s=>Buffer.from(s,'base64').toString('binary'),
    btoa:s=>Buffer.from(s,'binary').toString('base64'), alert:m=>alerts.push(m), confirm:()=>true,
    setTimeout(){}, clearTimeout(){}, console,
    fetch:async (url,options)=>{calls.push({url,options}); if(!ctx.responses.length) throw Error('Unexpected request'); return ctx.responses.shift();}});
  ctx.responses = [];
  vm.runInContext(source,ctx);
  vm.runInContext('populateCityFilter = () => {}; renderTable = () => {}; updateStats = () => {}; updateSaveBtn = () => {};',ctx);
  return {ctx,element,calls,alerts,removed,run:code=>vm.runInContext(code,ctx)};
}
const response=(body,status=200)=>({ok:status>=200&&status<300,status,json:async()=>body});
const file=(sha='original')=>response({sha,encoding:'base64',content:Buffer.from(JSON.stringify(live)).toString('base64')});
async function authenticated(login='donataska') {
  const t=setup(); t.element('passInput').value='test-only-token';
  t.ctx.responses.push(response({login}),response({permissions:{push:true}}),file());
  await t.run('login()'); return t;
}
(async()=>{
  let t=setup();
  assert(t.removed.includes('biomotorai_gh_config'));
  assert.equal(t.run('hasUnsaved()'),false);
  t.ctx.live=live;
  assert.equal(t.run('validateContainers(live).length'),live.length);
  for (const invalid of [{...live[0],id:'1);alert(1)//'},{...live[0],lat:91},{...live[0],lng:-181},{...live[0],active:'false'}]) {
    t.ctx.bad=[invalid]; assert.throws(()=>t.run('validateContainers(bad)'));
  }
  t.ctx.bad=[live[0],live[0]]; assert.throws(()=>t.run('validateContainers(bad)'));
  t.element('passInput').value='invalid-test-token'; t.ctx.responses.push(response({},401));
  await t.run('login()'); assert.equal(t.run('githubSession'),null); assert.equal(t.element('passInput').value,'');
  assert.equal(t.calls.length,1);
  t=setup(); t.element('passInput').value='test-only-token'; t.ctx.responses.push(response({login:'stranger'}));
  await t.run('login()'); assert.equal(t.run('githubSession'),null); assert.equal(t.calls.length,1);
  t=setup(); t.element('passInput').value='test-only-token';
  t.ctx.responses.push(response({login:'donataska'}),response({permissions:{push:false}}));
  await t.run('login()'); assert.equal(t.run('githubSession'),null); assert.equal(t.calls.length,2);
  for(const name of ['donataska','PmHouseHold']) {
    t=await authenticated(name); assert.equal(t.run('githubSession.login'),name);
    assert.equal(t.run('containers.length'),live.length); assert.equal(t.run('loadedSha'),'original');
    assert.equal(t.element('passInput').value,'');
    t.run('logout()'); assert.equal(t.run('githubSession'),null); assert.equal(t.run('hasUnsaved()'),false);
    assert.equal(t.run('containers.length'),0);
  }
  t=await authenticated(); t.run('containers[0].active = !containers[0].active');
  t.ctx.responses.push(response({},409)); await t.run('saveToGithub()');
  assert.equal(t.calls.length,4); assert.equal(t.calls[3].options.method,'PUT');
  assert.equal(JSON.parse(t.calls[3].options.body).sha,'original');
  assert.equal(t.run('hasUnsaved()'),true); assert.equal(t.run('loadedSha'),'original');
  assert(t.alerts.some(x=>x.includes('Kitas administratorius')));
  assert.equal(t.element('adminApp').inert,false);
  t.ctx.responses.push(response({content:{sha:'new-sha'}})); await t.run('saveToGithub()');
  assert.equal(t.run('loadedSha'),'new-sha'); assert.equal(t.run('hasUnsaved()'),false);
  assert(!html.includes('PASSWORD_HASH')); assert(!/localStorage\.setItem|sessionStorage\.setItem/.test(html));
  assert(t.calls.every(c=>c.url.startsWith('https://api.github.com/')));
  console.log('PASS: live data ('+live.length+'), invalid credentials, account allowlist, repository permissions, both admins, logout, stale-write conflict, successful save, token persistence and request destinations.');
})().catch(error=>{console.error(error);process.exitCode=1;});
