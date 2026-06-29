const express = require("express");
const router = express.Router();
const authRoutes = require("./auth_routes/auth_routes");
const sellerAuthRoutes = require("./seller_route");
const productRoutes = require("./product/product_routes");
const cartRoutes = require("./cart/cart_routes");
const addressRoutes = require("./address/address_routes");
const orderRoutes = require("./orders/orders_routes");
const reviewRoutes = require("./review/review_routes");
const adminRoutes = require("./admin/admin_routes");
const sellerRoutes = require("./seller/seller_routes");




router.use("/auth", authRoutes);
router.use("/auth/seller", sellerAuthRoutes);
router.use("/product", productRoutes);
router.use("/cart", cartRoutes);
router.use("/address", addressRoutes);
router.use("/order", orderRoutes);
router.use("/review", reviewRoutes);
router.use("/admin", adminRoutes);
router.use("/seller", sellerRoutes);



module.exports = router;
