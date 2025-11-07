const PDFDocument = require('pdfkit');
const streamBuffers = require('stream-buffers');

/**
 * createPDFBuffer(data, opts) -> Promise<Buffer>
 * data: { start, end, totalIncome, topProducts, inventory, sales }
 */
const createPDFBuffer = (data, opts = {}) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 30 });
      const writable = new streamBuffers.WritableStreamBuffer();

      doc.pipe(writable);

      doc.fontSize(18).text('Informe de ventas e inventario', { align: 'center' });
      doc.moveDown();
      doc.fontSize(12).text(`Periodo: ${data.start.toLocaleString()} - ${data.end.toLocaleString()}`);
      doc.moveDown();

      doc.fontSize(14).text('Resumen');
      doc.fontSize(12).text(`Ingresos totales: $${data.totalIncome.toFixed(2)}`);
      doc.moveDown();

      doc.fontSize(14).text('Productos más vendidos');
      data.topProducts.slice(0,10).forEach(p => {
        doc.fontSize(12).text(`${p.name} — Cantidad: ${p.qty}`);
      });
      doc.addPage();

      doc.fontSize(14).text('Inventario (snapshot)');
      data.inventory.forEach(i => {
        doc.fontSize(12).text(`${i.name} | Stock: ${i.quantity} | Precio venta: $${i.priceSale}`);
      });

      doc.addPage();
      doc.fontSize(14).text('Ventas (detallado)');
      data.sales.forEach(s => {
        const prodName = s.product?.name || 'Desconocido';
        doc.fontSize(12).text(`${new Date(s.date).toLocaleString()} - ${prodName} - Cant: ${s.quantity} - Total: $${s.total}`);
      });

      doc.end();

      writable.on('finish', () => {
        const buffer = writable.getContents();
        resolve(buffer);
      });
    } catch (err) {
      reject(err);
    }
  });
};

module.exports = { createPDFBuffer };
