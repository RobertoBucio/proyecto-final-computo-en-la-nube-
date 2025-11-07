require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const saleRoutes = require('./routes/saleRoutes');
const reportRoutes = require('./routes/reportRoutes');
const cron = require('node-cron');
const { sendScheduledReports } = require('./controllers/reportController');

const app = express();
connectDB();

app.use(cors());
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/sales', saleRoutes);
app.use('/api/reports', reportRoutes);

// Ruta simple para probar
app.get('/', (req, res) => res.send('API inventario-ventas funcionando'));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server corriendo en puerto ${PORT}`));

/*
  Cron jobs:
  - Semana: lunes a las 08:00 -> '0 8 * * MON'
  - Mes: primer día del mes a las 09:00 -> '0 9 1 * *'
  - Año: 1 de enero a las 10:00 -> '0 10 1 1 *'
  Ajusta la zona horaria si lo necesitas (node-cron usa la del servidor).
*/
cron.schedule('0 8 * * MON', () => {
  console.log('Ejecutando informe semanal programado');
  sendScheduledReports('weekly').catch(console.error);
});
cron.schedule('0 9 1 * *', () => {
  console.log('Ejecutando informe mensual programado');
  sendScheduledReports('monthly').catch(console.error);
});
cron.schedule('0 10 1 1 *', () => {
  console.log('Ejecutando informe anual programado');
  sendScheduledReports('yearly').catch(console.error);
});
