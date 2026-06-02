const adminService = require("../../services/admin_service");
const { responseHandler } = require("../../utils/helper");

const getSellers = async (req, res) => {
    const sellers = await adminService.getSellers(req.query);
    return responseHandler(res, 200, true, "Sellers fetched successfully", sellers);
};

const getPendingSellers = async (req, res) => {
    const sellers = await adminService.getSellers({
        ...req.query,
        status: "pending",
    });
    return responseHandler(res, 200, true, "Pending sellers fetched successfully", sellers);
};

const getSellerById = async (req, res) => {
    const seller = await adminService.findSellerById(req.params.sellerId);
    return responseHandler(res, 200, true, "Seller fetched successfully", seller);
};

const updateSellerStatus = (storeStatus, userStatus, message) => async (req, res) => {
    const seller = await adminService.updateSellerStatus(
        req.params.sellerId,
        storeStatus,
        userStatus
    );

    return responseHandler(res, 200, true, message, seller);
};

const getUsers = async (req, res) => {
    const users = await adminService.getUsers(req.query);
    return responseHandler(res, 200, true, "Users fetched successfully", users);
};

const getUserById = async (req, res) => {
    const user = await adminService.findCustomerById(req.params.userId);
    return responseHandler(res, 200, true, "User fetched successfully", user);
};

const updateUserStatus = (status, message) => async (req, res) => {
    const user = await adminService.updateUserStatus(req.params.userId, status);
    return responseHandler(res, 200, true, message, user);
};

const getProducts = async (req, res) => {
    const products = await adminService.getProducts(req.query);
    return responseHandler(res, 200, true, "Products fetched successfully", products);
};

const getPendingProducts = async (req, res) => {
    const products = await adminService.getProducts({
        ...req.query,
        status: "pending",
    });
    return responseHandler(res, 200, true, "Pending products fetched successfully", products);
};

const getProductById = async (req, res) => {
    const product = await adminService.findProductById(req.params.productId);
    return responseHandler(res, 200, true, "Product fetched successfully", product);
};

const updateProductStatus = (status, message) => async (req, res) => {
    const product = await adminService.updateProductStatus(req.params.productId, status);
    return responseHandler(res, 200, true, message, product);
};

const deleteProduct = async (req, res) => {
    await adminService.deleteProduct(req.params.productId);
    return responseHandler(res, 200, true, "Product deleted successfully");
};

const getOrders = async (req, res) => {
    const orders = await adminService.getOrders(req.query);
    return responseHandler(res, 200, true, "Orders fetched successfully", orders);
};

const getOrdersByStatus = (status, message) => async (req, res) => {
    const orders = await adminService.getOrders({
        ...req.query,
        status,
    });
    return responseHandler(res, 200, true, message, orders);
};

const getOrderById = async (req, res) => {
    const order = await adminService.findOrderById(req.params.orderId);
    return responseHandler(res, 200, true, "Order fetched successfully", order);
};

const updateOrderStatus = async (req, res) => {
    const order = await adminService.updateOrderStatus(
        req.params.orderId,
        req.body.status
    );

    return responseHandler(res, 200, true, "Order status updated successfully", order);
};

const getDashboard = async (req, res) => {
    const dashboard = await adminService.getDashboardSummary();
    return responseHandler(res, 200, true, "Dashboard fetched successfully", dashboard);
};

const getRevenueAnalytics = async (req, res) => {
    const revenue = await adminService.getRevenueAnalytics(req.query.type);
    return responseHandler(res, 200, true, "Revenue analytics fetched successfully", revenue);
};

const getOrderAnalytics = async (req, res) => {
    const orders = await adminService.getOrderAnalytics();
    return responseHandler(res, 200, true, "Order analytics fetched successfully", orders);
};

const getTopSellers = async (req, res) => {
    const sellers = await adminService.getTopSellers(req.query.limit);
    return responseHandler(res, 200, true, "Top sellers fetched successfully", sellers);
};

const getTopProducts = async (req, res) => {
    const products = await adminService.getTopProducts(req.query.limit);
    return responseHandler(res, 200, true, "Top products fetched successfully", products);
};

module.exports = {
    getSellers,
    getPendingSellers,
    getSellerById,
    approveSeller: updateSellerStatus("approved", "active", "Seller approved successfully"),
    rejectSeller: updateSellerStatus("rejected", null, "Seller rejected successfully"),
    blockSeller: updateSellerStatus("blocked", "blocked", "Seller blocked successfully"),
    unblockSeller: updateSellerStatus("approved", "active", "Seller unblocked successfully"),
    getUsers,
    getUserById,
    blockUser: updateUserStatus("blocked", "User blocked successfully"),
    unblockUser: updateUserStatus("active", "User unblocked successfully"),
    getProducts,
    getPendingProducts,
    getProductById,
    approveProduct: updateProductStatus("approved", "Product approved successfully"),
    rejectProduct: updateProductStatus("rejected", "Product rejected successfully"),
    deleteProduct,
    getOrders,
    getPendingOrders: getOrdersByStatus("pending", "Pending orders fetched successfully"),
    getDeliveredOrders: getOrdersByStatus("delivered", "Delivered orders fetched successfully"),
    getCancelledOrders: getOrdersByStatus("cancelled", "Cancelled orders fetched successfully"),
    getOrderById,
    updateOrderStatus,
    getDashboard,
    getRevenueAnalytics,
    getOrderAnalytics,
    getTopSellers,
    getTopProducts,
};
