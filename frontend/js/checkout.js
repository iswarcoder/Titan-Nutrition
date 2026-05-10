(function(){
  const cartList = document.getElementById('cartList');
  const cartTotalEl = document.getElementById('cartTotal');
  const statusEl = document.getElementById('status');
  const placeBtn = document.getElementById('placeOrder');
  const backBtn = document.getElementById('backBtn');

  function getToken(){ return localStorage.getItem('pm_token'); }
  function getUser(){ try{return JSON.parse(localStorage.getItem('pm_user')||'null')}catch(e){return null} }
  function getCart(){ try{return JSON.parse(localStorage.getItem('pm_cart')||'[]')}catch(e){return []} }

  function render(){ const items = getCart(); cartList.innerHTML=''; let total=0; if(items.length===0){ cartList.innerHTML='<p>Your cart is empty</p>'; } else { items.forEach(it=>{ const div=document.createElement('div'); div.className='cart-item'; div.innerHTML = `<div style="width:80px"><img src="${it.image||'/images/products/creatine/muscleblaze_creatine_monohydrate_100g.jpeg'}" style="width:100%;height:80px;object-fit:contain" onerror="this.src='/images/products/creatine/muscleblaze_creatine_monohydrate_100g.jpeg'"></div><div style="flex:1"><strong>${it.name}</strong><div>₹${it.price} x ${it.qty||it.quantity||1}</div></div>`; cartList.appendChild(div); total += (it.price||0) * (it.qty||it.quantity||1); }); }
    cartTotalEl.textContent = total; }

  async function ensureAuth(){ const token = getToken(); const user = getUser(); if(token && user) return { token, user }; const doAuth = confirm('You need to login to proceed. Login now?'); if(!doAuth) throw new Error('Login required'); const email = prompt('Email'); const pwd = prompt('Password'); if(!email||!pwd) throw new Error('Credentials required'); const res = await fetch('/api/auth/login', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ email, password: pwd }) }); const j = await res.json(); if(!res.ok) throw new Error(j.error||'Login failed'); localStorage.setItem('pm_token', j.token); localStorage.setItem('pm_user', JSON.stringify(j.user)); return { token: j.token, user: j.user }; }

  backBtn && (backBtn.onclick = ()=> location.href = '/');

  placeBtn && (placeBtn.onclick = async ()=>{
    try{
      statusEl.textContent = 'Processing order...';
      const { token, user } = await ensureAuth();
      const items = getCart(); if(items.length===0) return alert('Cart empty');
      const address = prompt('Shipping address'); if(!address) return alert('Address required');
      const total = items.reduce((s,i)=>s + (i.price||0) * (i.qty||i.quantity||1), 0);
      const res = await fetch('/api/orders', { method:'POST', headers:{ 'Content-Type':'application/json', 'Authorization': 'Bearer '+token }, body: JSON.stringify({ items, total, shipping: { address } }) });
      const j = await res.json(); if(!res.ok) { statusEl.textContent = ''; return alert(j.error || 'Order failed'); }
      // clear cart both local and server
      localStorage.removeItem('pm_cart'); try{ await fetch(`/api/cart/${user.id}`, { method:'DELETE', headers: { 'Authorization': 'Bearer '+token } }); }catch(e){}
      statusEl.textContent = 'Order placed successfully! Order ID: ' + j.id;
      render();
    }catch(err){ statusEl.textContent = ''; alert('Checkout error: '+(err.message||err)); }
  });

  render();
})();
