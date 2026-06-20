(function(){
  function renderCartCount(){
    const el = document.getElementById('cartCount');
    if(!el) return;
    el.textContent = cart.countDistinct().toString();
  }

  function setupAddToCart(){
    document.querySelectorAll('.add-to-cart').forEach(btn => {
      btn.addEventListener('click', function(){
        const name = this.dataset.name;
        const price = this.dataset.price;
        cart.addItem(name, price, 1);
        renderCartCount();
      });
    });
  }

  function setupCartPage(){
    const cartContainer = document.querySelector('#cart-container');
    if(!cartContainer) return;
    renderCart('#cart-container');
    renderCartCount();

    const clearBtn = document.getElementById('clear-cart');
    if(clearBtn){
      clearBtn.addEventListener('click', function(){
        if(confirm('¿Vaciar el carrito?')){
          cart.clear();
          renderCart('#cart-container');
          renderCartCount();
        }
      });
    }
  }

  function setupConfirmPage(){
    const summary = document.getElementById('order-summary');
    const form = document.getElementById('buyer-form');
    if(!summary || !form) return;
    const items = cart.getItems();
    if(items.length === 0){
      summary.innerHTML = '<p>El carrito está vacío.</p>';
    } else {
      let html = '<ul class="list-group mb-3">';
      items.forEach(it => {
        html += `<li class="list-group-item d-flex justify-content-between align-items-center">${it.name} x${it.qty} <span>${(it.price*it.qty).toFixed(2)} Bs.</span></li>`;
      });
      html += `</ul><div class="fw-bold">Total: ${cart.total().toFixed(2)} Bs.</div>`;
      summary.innerHTML = html;
    }

    form.addEventListener('submit', function(e){
      e.preventDefault();
      const buyer = {
        name: document.getElementById('buyer-name').value,
        email: document.getElementById('buyer-email').value,
        address: document.getElementById('buyer-address').value
      };
      localStorage.setItem('buyer', JSON.stringify(buyer));
      window.location.href = 'pasarela-pago.html';
    });
  }

  function setupPaymentPage(){
    const summary = document.getElementById('payment-summary');
    const payNow = document.getElementById('pay-now');
    const result = document.getElementById('payment-result');
    if(!summary) return;
    const items = cart.getItems();
    const buyer = JSON.parse(localStorage.getItem('buyer')||'null');
    if(items.length === 0){
      summary.innerHTML = '<p>Carrito vacío.</p>';
      if(payNow) payNow.disabled = true;
    } else {
      let html = '<ul class="list-group mb-3">';
      items.forEach(it => {
        html += `<li class="list-group-item d-flex justify-content-between align-items-center">${it.name} x${it.qty} <span>${(it.price*it.qty).toFixed(2)} Bs.</span></li>`;
      });
      html += `</ul><div class="fw-bold">Total: ${cart.total().toFixed(2)} Bs.</div>`;
      if(buyer) html += `<div class="mt-2">Comprador: ${buyer.name} - ${buyer.email}</div>`;
      summary.innerHTML = html;
    }

    if(payNow){
      payNow.addEventListener('click', function(){
        this.disabled = true;
        if(result) result.innerHTML = '<div class="alert alert-info">Procesando pago...</div>';
        setTimeout(function(){
          cart.clear();
          renderCartCount();
          if(result) result.innerHTML = '<div class="alert alert-success">Pago realizado con éxito. Gracias por su compra.</div><a class="btn btn-primary mt-2" href="../index.html">Volver al inicio</a>';
          localStorage.removeItem('buyer');
        }, 1200);
      });
    }
  }

  function setupSearch(){
    const searchForm = document.getElementById('search-form');
    const searchInput = document.getElementById('search-product');
    const container = document.querySelector('.flex-container');
    if(!searchForm || !searchInput || !container) return;

    searchForm.addEventListener('submit', function(e){
      e.preventDefault();
      const query = searchInput.value.trim().toLowerCase();
      if(!query) return;

      const items = Array.from(container.querySelectorAll('.flex-item'));
      let foundIndex = -1;

      items.forEach((item, index) => {
        item.classList.remove('search-highlight');
        const text = item.textContent.toLowerCase();
        if(foundIndex === -1 && text.includes(query)){
          foundIndex = index;
        }
      });

      if(foundIndex === -1){
        alert('Producto no encontrado. Intenta con otro nombre o palabra clave.');
        return;
      }

      const foundItem = items[foundIndex];
      container.insertBefore(foundItem, container.firstChild);
      foundItem.classList.add('search-highlight');
      foundItem.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }

  document.addEventListener('DOMContentLoaded', function(){
    setupAddToCart();
    setupCartPage();
    setupConfirmPage();
    setupPaymentPage();
    setupSearch();
    renderCartCount();
  });
})();
