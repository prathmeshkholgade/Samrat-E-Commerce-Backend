
const express = require("express");
const router = express.Router();
const authRoutes = require("./auth_routes/auth_routes");
const productRoutes = require("./product/product_routes");
const cartRoutes = require("./cart/cart_routes");



router.use("/auth", authRoutes);
router.use("/product", productRoutes);
router.use("/cart", cartRoutes);




module.exports = router;