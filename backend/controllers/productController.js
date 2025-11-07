const Product = require('../models/Product');

const createProduct = async (req, res) => {
  try {
    const p = new Product(req.body);
    const saved = await p.save();
    res.json(saved);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const getProducts = async (req, res) => {
  try {
    const list = await Product.find().sort({ createdAt: -1 });
    res.json(list);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const updateProduct = async (req, res) => {
  try {
    const upd = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(upd);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const deleteProduct = async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: 'Producto eliminado' });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

module.exports = { createProduct, getProducts, updateProduct, deleteProduct };
