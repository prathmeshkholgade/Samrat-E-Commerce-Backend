const sellerService = require("../../services/seller_service");
const { responseHandler } = require("../../utils/helper");

const getDashboard = async (req, res) => {
    const dashboard = await sellerService.getDashboardSummary(req.user.userId);
    return responseHandler(res, 200, true, "Seller dashboard fetched successfully", dashboard);
};

const getRevenueAnalytics = async (req, res) => {
    const revenue = await sellerService.getRevenueAnalytics(
        req.user.userId,
        req.query.type
    );

    return responseHandler(res, 200, true, "Revenue analytics fetched successfully", revenue);
};

const getOrders = async (req, res) => {
    const orders = await sellerService.getOrders(req.user.userId, req.query);
    return responseHandler(res, 200, true, "Seller orders fetched successfully", orders);
};

const getOrderById = async (req, res) => {
    const order = await sellerService.findSellerOrderById(
        req.user.userId,
        req.params.orderId
    );

    return responseHandler(res, 200, true, "Order fetched successfully", order);
};

const updateOrderStatus = async (req, res) => {
    const order = await sellerService.updateOrderStatus(
        req.user.userId,
        req.params.orderId,
        req.body.status
    );

    return responseHandler(res, 200, true, "Order status updated successfully", order);
};

const getOrderStatistics = async (req, res) => {
    const statistics = await sellerService.getOrderStatistics(req.user.userId);
    return responseHandler(res, 200, true, "Order statistics fetched successfully", statistics);
};

const getProducts = async (req, res) => {
    const products = await sellerService.getProducts(req.user.userId, req.query);
    return responseHandler(res, 200, true, "Seller products fetched successfully", products);
};

const getProductById = async (req, res) => {
    const product = await sellerService.findSellerProductById(
        req.user.userId,
        req.params.productId
    );

    return responseHandler(res, 200, true, "Product fetched successfully", product);
};

const getProductStatistics = async (req, res) => {
    const statistics = await sellerService.getProductStatistics(req.user.userId);
    return responseHandler(res, 200, true, "Product statistics fetched successfully", statistics);
};

const getReviews = async (req, res) => {
    const reviews = await sellerService.getReviews(req.user.userId, req.query);
    return responseHandler(res, 200, true, "Seller reviews fetched successfully", reviews);
};

const getReviewsByProduct = async (req, res) => {
    const reviews = await sellerService.getReviewsByProduct(
        req.user.userId,
        req.params.productId
    );

    return responseHandler(res, 200, true, "Product reviews fetched successfully", reviews);
};

module.exports = {
    getDashboard,
    getRevenueAnalytics,
    getOrders,
    getOrderById,
    updateOrderStatus,
    getOrderStatistics,
    getProducts,
    getProductById,
    getProductStatistics,
    getReviews,
    getReviewsByProduct,
};
