// Simple smoke test for auth, cart, and orders API endpoints
(async function(){
  const base = 'http://localhost:5000';
  function log(name, obj){ console.log('----', name, '----'); console.log(JSON.stringify(obj, null, 2)); }
  try{
    const h = await fetch(base + '/health');
    const health = await h.json();
    log('health', { status: h.status, body: health });

    const email = `smoke+${Date.now()}@example.com`;
    let res = await fetch(base + '/api/auth/register', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ name:'Smoke Tester', email, password: 'smokepass' }) });
    const reg = await res.json();
    log('register', { status: res.status, body: reg });

    let token = reg.token;
    let user = reg.user;
    if(!token){
      res = await fetch(base + '/api/auth/login', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ email, password: 'smokepass' }) });
      const lg = await res.json();
      log('login', { status: res.status, body: lg });
      token = lg.token; user = lg.user;
    }

    if(!token){ console.error('Auth failed, aborting tests'); process.exit(1); }

    const cartItems = [{ id: '0', name: 'Test product', price: 100, qty: 2 }];
    res = await fetch(`${base}/api/cart/${user.id}`, { method:'PUT', headers:{ 'Content-Type':'application/json', 'Authorization': 'Bearer '+token }, body: JSON.stringify({ items: cartItems, total: 200 }) });
    log('putCart', { status: res.status, body: await res.json() });

    res = await fetch(`${base}/api/cart/${user.id}`, { headers: { 'Authorization': 'Bearer '+token } });
    log('getCart', { status: res.status, body: await res.json() });

    res = await fetch(`${base}/api/orders`, { method:'POST', headers: { 'Content-Type':'application/json', 'Authorization': 'Bearer '+token }, body: JSON.stringify({ items: cartItems, total: 200, shipping: { address: '123 Test Lane' } }) });
    log('createOrder', { status: res.status, body: await res.json() });

    res = await fetch(`${base}/api/orders/${user.id}`, { headers: { 'Authorization': 'Bearer '+token } });
    log('getOrders', { status: res.status, body: await res.json() });

    res = await fetch(base + '/api/auth/logout', { method:'POST', headers: { 'Content-Type':'application/json', 'Authorization': 'Bearer '+token }, body: JSON.stringify({}) });
    log('logout', { status: res.status, body: await res.json() });

    console.log('Smoke tests finished');
    process.exit(0);
  } catch (err){
    console.error('Smoke test error', err && err.stack || err);
    process.exit(2);
  }
})();
