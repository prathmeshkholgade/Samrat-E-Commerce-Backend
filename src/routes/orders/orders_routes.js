
const express = require("express");
const router = express.Router();

const {
    verifyUser,
    isCustomer,
} = require("../../middlewares/middleware");

const orderController = require(
    "../../controllers/orders/orders_controller"
);
const { wrapAsync } = require("../../utils/wrap_async");

router.use(
    verifyUser,
    isCustomer
);

router.post(
    "/place",
    wrapAsync(orderController.placeOrder)
);

router.post(
    "/buy-now",
    wrapAsync(orderController.buyNow)
);


router.get(
    "/",
    wrapAsync(orderController.getMyOrders)
);

router.get(
    "/:id",
    wrapAsync(orderController.getOrderDetails)
);

router.patch(
    "/cancel/:id",
    wrapAsync(orderController.cancelOrder)
);

module.exports = router;
