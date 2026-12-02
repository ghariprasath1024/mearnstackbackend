const Cart = require("../Model/cartSchema");
const Product = require("../Model/productSchema");
const mongoose = require("mongoose");

// Get logged-in user's cart
exports.getCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id }).populate(
      "items.product",
    );
    return res.json(cart || { user: req.user._id, items: [] });
  } catch (error) {
    console.error("Cart fetch failed:", error.message);
    return res.status(500).json({ message: "Could not load cart." });
  }
};

// Add item to cart
exports.addToCart = async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;
    if (
      !mongoose.Types.ObjectId.isValid(productId) ||
      !Number.isInteger(quantity) ||
      quantity < 1
    ) {
      return res.status(400).json({ message: "Invalid product or quantity." });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: "Product not found." });
    }

    let cart = await Cart.findOne({ user: req.user._id });

    if (!cart) {
      if (quantity > product.stock) {
        return res.status(400).json({ message: "Not enough stock available." });
      }
      cart = await Cart.create({
        user: req.user._id,
        items: [{ product: productId, quantity }],
      });
    } else {
      const itemIndex = cart.items.findIndex(
        (item) => item.product.toString() === productId,
      );

      if (itemIndex > -1) {
        if (cart.items[itemIndex].quantity + quantity > product.stock) {
          return res.status(400).json({ message: "Not enough stock available." });
        }
        cart.items[itemIndex].quantity += quantity;
      } else {
        if (quantity > product.stock) {
          return res.status(400).json({ message: "Not enough stock available." });
        }
        cart.items.push({ product: productId, quantity });
      }
      await cart.save();
    }

    const updatedCart = await cart.populate("items.product");
    return res.status(200).json(updatedCart);
  } catch (error) {
    console.error("Add to cart failed:", error.message);
    return res.status(500).json({ message: "Could not add product to cart." });
  }
};

// Increase item quantity by 1
exports.increaseQty = async (req, res) => {
  try {
    const { productId } = req.params;
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return res.status(404).json({ message: "Cart not found" });

    const item = cart.items.find((i) => i.product.toString() === productId);
    if (!item) return res.status(404).json({ message: "Item not in cart" });

    item.quantity += 1;
    await cart.save();

    const updatedCart = await cart.populate("items.product");
    res.json(updatedCart);
  } catch (error) {
    console.error("Cart update failed:", error.message);
    return res.status(500).json({ message: "Could not update cart." });
  }
};

// Decrease item quantity by 1 (removes item if quantity reaches 0)
exports.decreaseQty = async (req, res) => {
  try {
    const { productId } = req.params;
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return res.status(404).json({ message: "Cart not found" });

    const itemIndex = cart.items.findIndex(
      (i) => i.product.toString() === productId,
    );
    if (itemIndex === -1)
      return res.status(404).json({ message: "Item not in cart" });

    if (cart.items[itemIndex].quantity > 1) {
      cart.items[itemIndex].quantity -= 1;
    } else {
      cart.items.splice(itemIndex, 1);
    }

    await cart.save();
    const updatedCart = await cart.populate("items.product");
    res.json(updatedCart);
  } catch (error) {
    console.error("Cart update failed:", error.message);
    return res.status(500).json({ message: "Could not update cart." });
  }
};

// Remove item completely from cart
exports.removeFromCart = async (req, res) => {
  try {
    const { productId } = req.params;
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return res.status(404).json({ message: "Cart not found" });

    cart.items = cart.items.filter((i) => i.product.toString() !== productId);
    await cart.save();

    const updatedCart = await cart.populate("items.product");
    res.json(updatedCart);
  } catch (error) {
    console.error("Cart update failed:", error.message);
    return res.status(500).json({ message: "Could not update cart." });
  }
};
