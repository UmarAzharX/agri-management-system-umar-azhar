const { test } = require('node:test');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
require('dotenv').config();
const base = 'http://127.0.0.1:' + (process.env.PORT_NAME || 5000) + '/api';
test('agriculture API workflow', async t => {
  async function request(method, route, status, body, token) {
    const headers = {};
    if (token) headers.Authorization = 'Bearer ' + token;
    const multipart = body instanceof FormData;
    if (body && !multipart) headers['Content-Type'] = 'application/json';
    const response = await fetch(base + route, { method, headers, body: multipart ? body : JSON.stringify(body) });
    const json = await response.json();
    assert.equal(response.status, status, method + ' ' + route + ': ' + json.message);
    assert.equal(json.succeeded, status < 300);
    console.log(method, route, status);
    return json;
  }
  await request('GET','/health',200);
  await request('GET','/crops',401);
  const login = (username,password) => request('POST','/users/login',200,{username,password});
  const admin = (await login('admin','Admin@123')).user.token;
  const username = 'test-' + randomUUID().slice(0,12);
  const user = {username,fullName:'Test Manager',email:username+'@example.test',password:randomUUID()};
  const account = (await request('POST','/users/register',201,user)).data;
  t.after(() => request('DELETE','/users/'+account.id,200,undefined,admin));
  assert.equal(account.role,'manager');
  await request('POST','/users/register',409,user);
  await request('POST','/users/login',401,{username,password:'incorrect'});
  const manager = (await login(username,user.password)).user.token;
  await request('GET','/users/me',200,undefined,manager);
  const crop = (await request('POST','/crops',201,{name:'Test Maize',field:'Test plot',cuttingDate:'2026-12-10',harvestQty:10},manager)).data;
  const route = '/crops/'+crop.id;
  t.after(() => request('DELETE',route,200,undefined,admin));
  await request('GET','/crops',200,undefined,manager);
  await request('PUT',route,403,{field:'B'},manager);
  await request('DELETE',route,403,undefined,manager);
  await request('PUT',route,200,{field:'B'},admin);
  const cnic = String(Date.now()).replace(/^(\d{5})(\d{7})(\d)$/, '$1-$2-$3');
  function form(quantity) {
    const data = new FormData();
    for(const [key,value] of Object.entries({name:'Test Buyer',cropId:crop.id,cnic,quantity,date:'2026-11-30'})) data.append(key,value);
    data.append('photo',new Blob([Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aY9sAAAAASUVORK5CYII=','base64')],{type:'image/png'}),'pixel.png');
    return data;
  }
  await request('POST','/buyers',400,form(11),manager);
  const buyer=(await request('POST','/buyers',201,form(1),manager)).data;
  await request('POST','/buyers',409,form(1),manager);
  await request('DELETE','/buyers/'+buyer.id,200,undefined,admin);
  await request('POST','/users/logout',200,{},manager);
});
