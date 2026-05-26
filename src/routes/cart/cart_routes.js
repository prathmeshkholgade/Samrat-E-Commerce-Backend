const express = require("express");
const router = express.Router();
const {
    verifyUser,
    isCustomer,
} = require("../../middlewares/middleware");
const cartController = require(
    "../../controllers/cart/cart_controller"
);

router.use(verifyUser, isCustomer);

router.post(
    "/add",
    cartController.addToCart
);

router.get(
    "/",
    cartController.getCart
);

router.patch(
    "/:id",
    cartController.updateCartItem
);

router.delete(
    "/:id",
    cartController.removeCartItem
);

router.delete(
    "/clear/all",
    cartController.clearCart
);

module.exports = router;