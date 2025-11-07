const API = 'http://localhost:5000/api';
const token = localStorage.getItem('token');

if(window.location.pathname.endsWith('dashboard.html')) {
  document.getElementById('saleForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const productId = document.getElementById('productSelect').value;
    const quantity = parseInt(document.getElementById('saleQty').value || '0');
    const res = await fetch(`${API}/sales`, {
      method: 'POST',
      headers: { 'Content-Type':'application/json', 'Authorization':'Bearer '+token },
      body: JSON.stringify({ productId, quantity })
    });
    const data = await res.json();
    if(data._id) {
      alert('Venta registrada');
      loadProducts();
      loadSales();
    } else alert(data.message || 'Error al registrar venta');
  });

  async function loadSales(){
    const res = await fetch(`${API}/sales`, { headers: { 'Authorization':'Bearer '+token }});
    const list = await res.json();
    const ul = document.getElementById('salesList');
    ul.innerHTML = '';
    list.forEach(s => {
      const li = document.createElement('li');
      li.innerText = `${new Date(s.date).toLocaleString()} - ${s.product?.name || 'Desconocido'} - Cant: ${s.quantity} - Total: $${s.total}`;
      ul.appendChild(li);
    });
  }
  window.loadSales = loadSales; // para acceso global
}
