const express = require("express");
const router = express.Router();
const {
    verifyUser,
    isCustomer,
} = require("../../middlewares/middleware");
const cartController = require(
    "../../controllers/cart/cart_controller"
);
const { wrapAsync } = require("../../utils/wrap_async");

router.use(verifyUser, isCustomer);

router.post(
    "/add",
    wrapAsync(cartController.addToCart)
);

router.get(
    "/",
    wrapAsync(cartController.getCart)
);

router.patch(
    "/:id",
    wrapAsync(cartController.updateCartItem)
);

router.delete(
    "/:id",
    wrapAsync(cartController.removeCartItem)
);

router.delete(
    "/clear/all",
    wrapAsync(cartController.clearCart)
);

module.exports = router;
