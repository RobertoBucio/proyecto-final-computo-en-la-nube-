const API = 'http://localhost:5000/api';
const token = localStorage.getItem('token');
if(window.location.pathname.endsWith('dashboard.html')) {
  // views
  const ventasView = document.getElementById('ventasView');
  const inventarioView = document.getElementById('inventarioView');
  const reportesView = document.getElementById('reportesView');

  document.getElementById('btnVentas').onclick = () => { showView(ventasView); loadProducts(); loadSales(); };
  document.getElementById('btnInventario').onclick = () => { showView(inventarioView); loadProducts(); };
  document.getElementById('btnReportes').onclick = () => { showView(reportesView); };

  document.getElementById('btnLogout').onclick = () => { localStorage.removeItem('token'); window.location='/frontend/index.html'; };

  function showView(v){
    [ventasView, inventarioView, reportesView].forEach(x => x.classList.add('hidden'));
    v.classList.remove('hidden');
  }

  // Product form
  document.getElementById('productForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('pname').value;
    const quantity = parseInt(document.getElementById('pqty').value || '0');
    const priceCost = parseFloat(document.getElementById('pcost').value || '0');
    const priceSale = parseFloat(document.getElementById('psale').value || '0');

    const res = await fetch(`${API}/products`, {
      method: 'POST',
      headers: { 'Content-Type':'application/json', 'Authorization':'Bearer '+token },
      body: JSON.stringify({ name, quantity, priceCost, priceSale })
    });
    const data = await res.json();
    alert(data.message || 'Producto agregado');
    loadProducts();
  });

  async function loadProducts(){
    const res = await fetch(`${API}/products`, { headers: { 'Authorization':'Bearer '+token }});
    const list = await res.json();
    const ul = document.getElementById('productList');
    const sel = document.getElementById('productSelect');
    ul.innerHTML = '';
    sel.innerHTML = '';
    list.forEach(p => {
      const li = document.createElement('li');
      li.innerText = `${p.name} - Stock: ${p.quantity} - $${p.priceSale}`;
      ul.appendChild(li);
      const opt = document.createElement('option');
      opt.value = p._id; opt.innerText = p.name;
      sel.appendChild(opt);
    });
  }

  // initial
  showView(ventasView);
  loadProducts();
}
