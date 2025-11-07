const Sale = require('../models/Sale');
const Product = require('../models/Product');

const createSale = async (req, res) => {
  try {
    const { productId, quantity, userId } = req.body;
    const product = await Product.findById(productId);
    if(!product) return res.status(404).json({ message: 'Producto no existe' });
    if(product.quantity < quantity) return res.status(400).json({ message: 'Stock insuficiente' });

    const total = quantity * product.priceSale;
    const sale = new Sale({ product: productId, quantity, total, user: userId });
    await sale.save();

    product.quantity -= quantity;
    await product.save();

    res.json(sale);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const getSales = async (req, res) => {
  try {
    const sales = await Sale.find().populate('product').sort({ date: -1 });
    res.json(sales);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

module.exports = { createSale, getSales };
