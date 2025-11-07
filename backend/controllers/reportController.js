const Product = require('../models/Product');
const Sale = require('../models/Sale');
const User = require('../models/User');
const { createPDFBuffer } = require('../utils/pdfGenerator');
const { sendMailWithAttachment } = require('../utils/mailer');

/**
 * helper to compute date ranges
 */
const getDateRange = (type) => {
  const now = new Date();
  let start, end;
  if(type === 'weekly') {
    // last 7 days
    end = new Date(now);
    start = new Date(now);
    start.setDate(start.getDate() - 7);
  } else if(type === 'monthly') {
    end = new Date(now);
    start = new Date(now.getFullYear(), now.getMonth(), 1);
  } else if(type === 'yearly') {
    end = new Date(now);
    start = new Date(now.getFullYear(), 0, 1);
  } else {
    // default last 7 days
    end = new Date(now);
    start = new Date(now);
    start.setDate(start.getDate() - 7);
  }
  return { start, end };
};

const buildReportData = async (type) => {
  const { start, end } = getDateRange(type);
  // ventas en rango
  const sales = await Sale.find({ date: { $gte: start, $lte: end } }).populate('product');
  // totales
  const totalIncome = sales.reduce((s, v) => s + v.total, 0);
  // productos más vendidos
  const soldMap = {};
  sales.forEach(s => {
    const name = s.product?.name || 'Desconocido';
    soldMap[name] = (soldMap[name] || 0) + s.quantity;
  });
  const topProducts = Object.entries(soldMap).map(([name, qty]) => ({ name, qty }))
    .sort((a,b)=>b.qty-a.qty);

  // inventario snapshot
  const inventory = await Product.find();

  return { start, end, totalIncome, topProducts, inventory, sales };
};

const generateReportAndSend = async (req, res) => {
  try {
    const { type = 'weekly', email } = req.body;
    const user = await User.findById(req.user.id);
    const targetEmail = email || user?.notifyEmail;
    if(!targetEmail) return res.status(400).json({ message: 'No se indicó correo destino' });

    const data = await buildReportData(type);
    const buffer = await createPDFBuffer(data, { type });

    // enviar por mail
    await sendMailWithAttachment({ to: targetEmail, subject: `Informe ${type}`, text: 'Adjunto informe', filename: `informe_${type}.pdf`, content: buffer });
    res.json({ message: 'Informe enviado' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

const previewReport = async (req, res) => {
  try {
    const { type = 'weekly' } = req.body;
    const data = await buildReportData(type);
    const buffer = await createPDFBuffer(data, { type });
    res.setHeader('Content-Type', 'application/pdf');
    res.send(buffer);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * Used by cron scheduler to send to all users who have notifyEmail set
 */
const sendScheduledReports = async (type) => {
  const users = await User.find({ notifyEmail: { $exists: true, $ne: null } });
  for(const u of users) {
    const data = await buildReportData(type);
    const buffer = await createPDFBuffer(data, { type });
    await sendMailWithAttachment({ to: u.notifyEmail, subject: `Informe programado ${type}`, text: 'Adjunto informe', filename: `informe_${type}.pdf`, content: buffer });
  }
};

module.exports = { generateReportAndSend, previewReport, sendScheduledReports };
