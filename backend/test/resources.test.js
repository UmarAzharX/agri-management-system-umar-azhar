const { test } = require('node:test');
const assert = require('node:assert/strict');
require('dotenv').config();
const base = 'http://127.0.0.1:' + (process.env.PORT_NAME || 5000) + '/api';
test('farm resource CRUD and attendance uniqueness', async () => {
  const login = await fetch(base + '/users/login', {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username:'admin',password:'Admin@123'})});
  const {user} = await login.json();
  const headers = {'Content-Type':'application/json',Authorization:'Bearer '+user.token};
  async function request(method,path,status,body) {
    const response = await fetch(base+path,{method,headers,body:JSON.stringify(body)});
    const json = await response.json();
    assert.equal(response.status,status,method+' '+path+' '+json.message);
    return json.data;
  }
  const cleanup = [];
  async function exercise(resource,body,update) {
    const path='/'+resource;
    const created=await request('POST',path,201,body);
    const detail=path+'/'+created.id;
    cleanup.unshift(detail);
    assert.equal((await request('GET',detail,200)).id,created.id);
    assert.ok((await request('GET',path,200)).some(row=>row.id===created.id));
    const updated=await request('PUT',detail,200,update);
    for(const [key,value] of Object.entries(update)) assert.equal(updated[key],value);
    return created.id;
  }
  const date='2026-11-30';
  try {
    const cropId=await exercise('crops',{name:'Wheat',field:'Test',cuttingDate:date},{field:'Trial field'});
    await exercise('orders',{cropId,quantity:2,orderDate:date,status:'Pending'},{status:'Delivered'});
    await exercise('tasks',{title:'Water test plot',type:'Irrigation',cropId,dueDate:date,status:'Pending'},{status:'Done'});
    await exercise('expenses',{cropId,category:'Seeds',amount:10,date},{note:'Trial'});
    await exercise('inventory',{item:'Wheat seed',type:'Seed',qty:3,minQty:1,unit:'kg'},{unit:'bags'});
    const cnic=String(Date.now()).replace(/^(\d{5})(\d{7})(\d)$/, '$1-$2-$3');
    const workerId=await exercise('workers',{fullName:'Trial Worker',cnic,phone:'00000000000',role:'Helper',dailyWage:100,joinDate:date,status:'Active'},{status:'Inactive'});
    const attendance={workerId,date,status:'Present'};
    await exercise('attendance',attendance,{status:'Absent'});
    await request('POST','/attendance',400,attendance);
    const equipmentId=await exercise('equipment',{name:'Trial pump',type:'Pump',purchaseDate:date,status:'Active',serviceIntervalDays:30},{status:'Idle'});
    await exercise('maintenance',{equipmentId,date,description:'Inspection',cost:10,performedBy:'Trial Worker'},{description:'Completed inspection'});
    assert.ok(Array.isArray(await request('GET','/activity',200)));
  } finally {
    for(const path of cleanup) await request('DELETE',path,200);
  }
});
