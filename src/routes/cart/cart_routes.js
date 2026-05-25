const express = require("express");
const router = express.Router();
const {
    verifyUser,
} = require("../../middlewares/middleware");

const cartController = require(
    "../../controllers/cart/cart_controller"
);

router.post(
    "/add",
    verifyUser,
    cartController.addToCart
);

router.get(
    "/",
    verifyUser,
    cartController.getCart
);

router.patch(
    "/:id",
    verifyUser,
    cartController.updateCartItem
);

router.delete(
    "/:id",
    verifyUser,
    cartController.removeCartItem
);

router.delete(
    "/clear/all",
    verifyUser,
    cartController.clearCart
);

module.exports = router;