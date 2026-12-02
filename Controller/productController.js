const mongoose = require("mongoose");
const productModel = require("../Model/productSchema");

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

exports.postProduct = async (req, res) => {
  try {
    const product = await productModel.create(req.body);
    return res.status(201).json({ message: "Product created.", product });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: error.message });
    }

    console.error("Product creation failed:", error.message);
    return res.status(500).json({ message: "Could not create product." });
  }
};

exports.getProduct = async (req, res) => {
  try {
    const products = await productModel.find().sort({ createdAt: -1 });
    return res.status(200).json({ product: products });
  } catch (error) {
    console.error("Product fetch failed:", error.message);
    return res.status(500).json({ message: "Could not load products." });
  }
};

exports.getProductById = async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ message: "Invalid product ID." });
  }

  try {
    const product = await productModel.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found." });
    }
    return res.status(200).json({ product });
  } catch (error) {
    console.error("Product fetch failed:", error.message);
    return res.status(500).json({ message: "Could not load product." });
  }
};

exports.getProductByIdAndUpdate = async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ message: "Invalid product ID." });
  }

  try {
    const product = await productModel.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true },
    );
    if (!product) {
      return res.status(404).json({ message: "Product not found." });
    }
    return res.status(200).json({ message: "Product updated.", product });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: error.message });
    }

    console.error("Product update failed:", error.message);
    return res.status(500).json({ message: "Could not update product." });
  }
};

exports.getProductByIdAndDelete = async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ message: "Invalid product ID." });
  }

  try {
    const product = await productModel.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found." });
    }
    return res.status(200).json({ message: "Product deleted." });
  } catch (error) {
    console.error("Product deletion failed:", error.message);
    return res.status(500).json({ message: "Could not delete product." });
  }
};
