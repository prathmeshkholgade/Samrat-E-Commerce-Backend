const express = require("express");
const router = express.Router();
const {
    verifyUser,
    isSeller,
    isApprovedSeller,
    validateRequest,
    validateQuery,
    validateParams,
} = require("../../middlewares/middleware");
const { wrapAsync } = require("../../utils/wrap_async");
const sellerController = require("../../controllers/seller/seller_controller");
const {
    sellerProductListQuery,
    orderListQuery,
    revenueTypeQuery,
    reviewsListQuery,
    productIdParams,
    orderIdParams,
    sellerOrderStatusSchema,
} = require("../../validations/admin_seller_validation");

router.use(verifyUser, isSeller, isApprovedSeller);

router.get("/dashboard", wrapAsync(sellerController.getDashboard));
router.get("/dashboard/revenue", validateQuery(revenueTypeQuery), wrapAsync(sellerController.getRevenueAnalytics));

router.get("/orders", validateQuery(orderListQuery), wrapAsync(sellerController.getOrders));
router.get("/orders/statistics", wrapAsync(sellerController.getOrderStatistics));
router.get("/orders/:orderId", validateParams(orderIdParams), wrapAsync(sellerController.getOrderById));
router.patch(
    "/orders/:orderId/status",
    validateParams(orderIdParams),
    validateRequest(sellerOrderStatusSchema),
    wrapAsync(sellerController.updateOrderStatus)
);

router.get("/products", validateQuery(sellerProductListQuery), wrapAsync(sellerController.getProducts));
router.get("/products/statistics", wrapAsync(sellerController.getProductStatistics));
router.get("/products/:productId", validateParams(productIdParams), wrapAsync(sellerController.getProductById));

router.get("/reviews", validateQuery(reviewsListQuery), wrapAsync(sellerController.getReviews));
router.get("/reviews/:productId", validateParams(productIdParams), wrapAsync(sellerController.getReviewsByProduct));

module.exports = router;
