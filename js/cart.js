(function(){
  function getCart(){ return JSON.parse(localStorage.getItem('cart')||'[]'); }
  function saveCart(c){ localStorage.setItem('cart', JSON.stringify(c)); }
  window.cart = {
    addItem: function(name, price, qty=1){
      const c = getCart();
      const existing = c.find(i => i.name === name);
      if(existing){ existing.qty = Number(existing.qty) + Number(qty); }
      else { c.push({ name: name, price: Number(price), qty: Number(qty) }); }
      saveCart(c);
    },
    getItems: getCart,
    clear: function(){ localStorage.removeItem('cart'); },

    // Elimina el producto completo (el item completo del array)
    removeItem: function(name){
      const c = getCart();
      const next = c.filter(i => i.name !== name);
      saveCart(next);
    },

    // # de productos distintos (items únicos)
    countDistinct: function(){
      return getCart().length;
    },

    total: function(){ return getCart().reduce((s,i)=> s + (i.price * i.qty), 0); }
  };

  window.renderCart = function(containerSelector){
    const c = getCart();
    const container = document.querySelector(containerSelector);
    if(!container) return;
    if(c.length === 0){ container.innerHTML = '<p>Su carrito está vacío.</p>'; return; }
    let html = '<table class="table"><thead><tr><th>Producto</th><th>Cantidad</th><th>Precio</th><th>Subtotal</th><th>Acciones</th></tr></thead><tbody>';
    c.forEach(item => {
      html += `<tr>
        <td>${item.name}</td>
        <td>${item.qty}</td>
        <td>${item.price.toFixed(2)} Bs.</td>
        <td>${(item.price*item.qty).toFixed(2)} Bs.</td>
        <td>
          <button class="btn btn-sm btn-danger" data-remove="${item.name}">Eliminar</button>
        </td>
      </tr>`;
    });

    // Delegación simple: manejar clicks en botones eliminar
    container.querySelectorAll('button[data-remove]').forEach(btn => {
      btn.addEventListener('click', function(){
        const name = this.getAttribute('data-remove');
        window.cart.removeItem(name);
        window.renderCart(containerSelector);
      });
    });
    html += `</tbody></table><div class="fw-bold">Total: ${window.cart.total().toFixed(2)} Bs.</div>`;
    container.innerHTML = html;
  };
})();
