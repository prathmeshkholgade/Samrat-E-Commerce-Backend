const express = require("express");
const router = express.Router();
const {
    verifyUser,
    isAdmin,
    validateRequest,
    validateQuery,
    validateParams,
} = require("../../middlewares/middleware");
const { wrapAsync } = require("../../utils/wrap_async");
const adminController = require("../../controllers/admin/admin_controller");
const {
    sellerListQuery,
    userListQuery,
    productListQuery,
    orderListQuery,
    revenueTypeQuery,
    topLimitQuery,
    sellerIdParams,
    userIdParams,
    productIdParams,
    orderIdParams,
    adminOrderStatusSchema,
} = require("../../validations/admin_seller_validation");

router.use(verifyUser, isAdmin);

router.get("/sellers", validateQuery(sellerListQuery), wrapAsync(adminController.getSellers));
router.get("/sellers/pending", validateQuery(sellerListQuery), wrapAsync(adminController.getPendingSellers));
router.get("/sellers/:sellerId", validateParams(sellerIdParams), wrapAsync(adminController.getSellerById));
router.patch("/sellers/:sellerId/approve", validateParams(sellerIdParams), wrapAsync(adminController.approveSeller));
router.patch("/sellers/:sellerId/reject", validateParams(sellerIdParams), wrapAsync(adminController.rejectSeller));
router.patch("/sellers/:sellerId/block", validateParams(sellerIdParams), wrapAsync(adminController.blockSeller));
router.patch("/sellers/:sellerId/unblock", validateParams(sellerIdParams), wrapAsync(adminController.unblockSeller));

router.get("/users", validateQuery(userListQuery), wrapAsync(adminController.getUsers));
router.get("/users/:userId", validateParams(userIdParams), wrapAsync(adminController.getUserById));
router.patch("/users/:userId/block", validateParams(userIdParams), wrapAsync(adminController.blockUser));
router.patch("/users/:userId/unblock", validateParams(userIdParams), wrapAsync(adminController.unblockUser));

router.get("/products", validateQuery(productListQuery), wrapAsync(adminController.getProducts));
router.get("/products/pending", validateQuery(productListQuery), wrapAsync(adminController.getPendingProducts));
router.get("/products/:productId", validateParams(productIdParams), wrapAsync(adminController.getProductById));
router.patch("/products/:productId/approve", validateParams(productIdParams), wrapAsync(adminController.approveProduct));
router.patch("/products/:productId/reject", validateParams(productIdParams), wrapAsync(adminController.rejectProduct));
router.delete("/products/:productId", validateParams(productIdParams), wrapAsync(adminController.deleteProduct));

router.get("/orders", validateQuery(orderListQuery), wrapAsync(adminController.getOrders));
router.get("/orders/pending", validateQuery(orderListQuery), wrapAsync(adminController.getPendingOrders));
router.get("/orders/delivered", validateQuery(orderListQuery), wrapAsync(adminController.getDeliveredOrders));
router.get("/orders/cancelled", validateQuery(orderListQuery), wrapAsync(adminController.getCancelledOrders));
router.get("/orders/:orderId", validateParams(orderIdParams), wrapAsync(adminController.getOrderById));
router.patch(
    "/orders/:orderId/status",
    validateParams(orderIdParams),
    validateRequest(adminOrderStatusSchema),
    wrapAsync(adminController.updateOrderStatus)
);

router.get("/dashboard", wrapAsync(adminController.getDashboard));
router.get("/dashboard/revenue", validateQuery(revenueTypeQuery), wrapAsync(adminController.getRevenueAnalytics));
router.get("/dashboard/orders", wrapAsync(adminController.getOrderAnalytics));
router.get("/dashboard/top-sellers", validateQuery(topLimitQuery), wrapAsync(adminController.getTopSellers));
router.get("/dashboard/top-products", validateQuery(topLimitQuery), wrapAsync(adminController.getTopProducts));

module.exports = router;
