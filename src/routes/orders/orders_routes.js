// routes/order/order_routes.js

const express = require("express");

const router = express.Router();

const {
    verifyUser,
    isCustomer,
} = require("../../middlewares/middleware");

const orderController = require(
    "../../controllers/orders/orders_controller"
);

router.use(
    verifyUser,
    isCustomer
);

router.post(
    "/place",
    orderController.placeOrder
);
router.post(
    "/buy-now",
    orderController.buyNow
);


router.get(
    "/",
    orderController.getMyOrders
);

router.get(
    "/:id",
    orderController.getOrderDetails
);

router.patch(
    "/cancel/:id",
    orderController.cancelOrder
);

module.exports = router;