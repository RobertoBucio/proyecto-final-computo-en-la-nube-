const API = 'http://localhost:5000/api';
const token = localStorage.getItem('token');

if(window.location.pathname.endsWith('dashboard.html')) {
  document.getElementById('btnPreviewWeekly').addEventListener('click', async () => {
    const res = await fetch(`${API}/reports/preview`, {
      method: 'POST',
      headers: { 'Content-Type':'application/json', 'Authorization':'Bearer '+token },
      body: JSON.stringify({ type: 'weekly' })
    });
    if(res.ok) {
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      window.open(url, '_blank');
    } else {
      const txt = await res.json();
      alert(txt.message || 'Error previsualización');
    }
  });

  document.getElementById('btnSendWeekly').addEventListener('click', async () => {
    const email = document.getElementById('customEmail').value || null;
    const res = await fetch(`${API}/reports/send`, {
      method: 'POST',
      headers: { 'Content-Type':'application/json', 'Authorization':'Bearer '+token },
      body: JSON.stringify({ type: 'weekly', email })
    });
    const data = await res.json();
    alert(data.message || 'Operación completada');
  });
}
