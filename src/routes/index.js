
const express = require("express");
const router = express.Router();
const authRoutes = require("./auth_routes/auth_routes");
const productRoutes = require("./product/product_routes");
const cartRoutes = require("./cart/cart_routes");
const addressRoutes = require("./address/address_routes");
const orderRoutes = require("./orders/orders_routes");
const reviewRoutes = require("./review/review_routes");




router.use("/auth", authRoutes);
router.use("/product", productRoutes);
router.use("/cart", cartRoutes);
router.use("/address", addressRoutes);
router.use("/order", orderRoutes);
router.use("/review", reviewRoutes);





module.exports = router;