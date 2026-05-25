
const express = require("express");
const router = express.Router();
const authRoutes = require("./auth_routes/auth_routes");
const productRoutes = require("./product/product_routes");


router.use("/auth", authRoutes);
router.use("/product", productRoutes);



module.exports = router;