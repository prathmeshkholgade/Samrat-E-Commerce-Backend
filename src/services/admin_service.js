const {
    User,
    Store,
    Product,
    Category,
    ProductImage,
    Order,
    OrderItem,
    Address,
} = require("../models");
const { Op } = require("sequelize");
const ExpressError = require("../utils/express_error");

const ORDER_STATUSES = [
    "pending",
    "confirmed",
    "processing",
    "shipped",
    "out_for_delivery",
    "delivered",
    "cancelled",
    "returned",
    "refunded",
];

const getPagination = (query) => {
    const page = Math.max(Number(query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(query.limit) || 10, 1), 100);
    return {
        page,
        limit,
        offset: (page - 1) * limit,
    };
};

const paginatedResponse = (result, page, limit, key) => ({
    total: result.count,
    [key]: result.rows,
    currentPage: page,
    totalPages: Math.ceil(result.count / limit),
});

const sellerInclude = [{ model: Store, as: "store" }];

const orderInclude = [
    {
        model: User,
        as: "user",
        attributes: ["id", "full_name", "email", "phone", "status"],
    },
    { model: Store, as: "store" },
    { model: Address, as: "address" },
    {
        model: OrderItem,
        as: "items",
        include: [{ model: Product, as: "product" }],
    },
];

const productInclude = [
    { model: Store },
    { model: User, attributes: ["id", "full_name", "email", "phone"] },
    { model: Category, attributes: ["id", "slug", "name"] },
];

const productDetailInclude = [
    { model: ProductImage, as: "images" },
    ...productInclude,
];

const findSellerById = async (sellerId, includePassword = false) => {
    const seller = await User.findOne({
        where: {
            id: sellerId,
            role: "seller",
        },
        include: sellerInclude,
        attributes: includePassword ? undefined : { exclude: ["password"] },
    });

    if (!seller) {
        throw new ExpressError("Seller not found", 404);
    }

    return seller;
};

const getSellers = async (query) => {
    const { page, limit, offset } = getPagination(query);
    const where = { role: "seller" };

    if (query.status) {
        where["$store.status$"] = query.status;
    }

    const sellers = await User.findAndCountAll({
        where,
        include: sellerInclude,
        attributes: { exclude: ["password"] },
        limit,
        offset,
        distinct: true,
        subQuery: false,
        order: [["createdAt", "DESC"]],
    });

    return paginatedResponse(sellers, page, limit, "sellers");
};

const updateSellerStatus = async (sellerId, storeStatus, userStatus) => {
    const seller = await findSellerById(sellerId, true);

    if (!seller.store) {
        throw new ExpressError("Seller store not found", 404);
    }

    await seller.store.update({ status: storeStatus });
    if (userStatus) {
        await seller.update({ status: userStatus });
    }

    return User.findByPk(seller.id, {
        include: sellerInclude,
        attributes: { exclude: ["password"] },
    });
};

const getUsers = async (query) => {
    const { page, limit, offset } = getPagination(query);
    const where = { role: "customer" };

    if (query.status) {
        where.status = query.status;
    }

    const users = await User.findAndCountAll({
        where,
        attributes: { exclude: ["password"] },
        limit,
        offset,
        order: [["createdAt", "DESC"]],
    });

    return paginatedResponse(users, page, limit, "users");
};

const findCustomerById = async (userId, includePassword = false) => {
    const user = await User.findOne({
        where: {
            id: userId,
            role: "customer",
        },
        attributes: includePassword ? undefined : { exclude: ["password"] },
    });

    if (!user) {
        throw new ExpressError("User not found", 404);
    }

    return user;
};

const updateUserStatus = async (userId, status) => {
    const user = await findCustomerById(userId, true);
    await user.update({ status });

    return User.findByPk(user.id, {
        attributes: { exclude: ["password"] },
    });
};

const getProducts = async (query) => {
    const { page, limit, offset } = getPagination(query);
    const where = {};

    if (query.status) {
        where.status = query.status;
    }

    if (query.search) {
        where.name = {
            [Op.like]: `%${query.search}%`,
        };
    }

    const products = await Product.findAndCountAll({
        where,
        include: productInclude,
        limit,
        offset,
        distinct: true,
        order: [["createdAt", "DESC"]],
    });

    return paginatedResponse(products, page, limit, "products");
};

const findProductById = async (productId, withDetails = true) => {
    const product = await Product.findByPk(productId, {
        include: withDetails ? productDetailInclude : undefined,
    });

    if (!product) {
        throw new ExpressError("Product not found", 404);
    }

    return product;
};

const updateProductStatus = async (productId, status) => {
    const product = await findProductById(productId, false);

    await product.update({
        status,
        isActive: status === "approved" ? true : product.isActive,
    });

    return product;
};

const deleteProduct = async (productId) => {
    const product = await findProductById(productId, false);
    await product.destroy();
};

const getOrders = async (query) => {
    const { page, limit, offset } = getPagination(query);
    const where = {};

    if (query.status) {
        where.status = query.status;
    }

    const orders = await Order.findAndCountAll({
        where,
        include: orderInclude,
        limit,
        offset,
        distinct: true,
        order: [["createdAt", "DESC"]],
    });

    return paginatedResponse(orders, page, limit, "orders");
};

const findOrderById = async (orderId, withDetails = true) => {
    const order = await Order.findByPk(orderId, {
        include: withDetails ? orderInclude : undefined,
    });

    if (!order) {
        throw new ExpressError("Order not found", 404);
    }

    return order;
};

const updateOrderStatus = async (orderId, status) => {
    if (!ORDER_STATUSES.includes(status)) {
        throw new ExpressError("Invalid order status", 400);
    }

    const order = await findOrderById(orderId, false);
    await order.update({ status });
    return order;
};

const getDashboardSummary = async () => {
    const [
        totalUsers,
        totalSellers,
        totalProducts,
        totalOrders,
        deliveredOrders,
    ] = await Promise.all([
        User.count({ where: { role: "customer" } }),
        User.count({ where: { role: "seller" } }),
        Product.count(),
        Order.count(),
        Order.findAll({
            where: { status: "delivered" },
            attributes: ["final_amount"],
            raw: true,
        }),
    ]);

    const totalRevenue = deliveredOrders.reduce(
        (sum, order) => sum + Number(order.final_amount || 0),
        0
    );

    return {
        totalUsers,
        totalSellers,
        totalProducts,
        totalOrders,
        totalRevenue,
    };
};

const getBucketKey = (date, type) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    if (type === "yearly") return `${year}`;
    if (type === "monthly") return `${year}-${month}`;
    if (type === "weekly") {
        const firstDay = new Date(year, 0, 1);
        const week = Math.ceil((((date - firstDay) / 86400000) + firstDay.getDay() + 1) / 7);
        return `${year}-W${String(week).padStart(2, "0")}`;
    }
    return `${year}-${month}-${day}`;
};

const normalizeRevenueType = (type) => (
    ["daily", "weekly", "monthly", "yearly"].includes(type) ? type : "monthly"
);

const buildRevenueAnalytics = async (where, type) => {
    const revenueType = normalizeRevenueType(type);
    const orders = await Order.findAll({
        where,
        attributes: ["final_amount", "createdAt"],
        raw: true,
    });

    return Object.values(orders.reduce((acc, order) => {
        const key = getBucketKey(new Date(order.createdAt), revenueType);
        if (!acc[key]) {
            acc[key] = { period: key, revenue: 0 };
        }
        acc[key].revenue += Number(order.final_amount || 0);
        return acc;
    }, {})).sort((a, b) => a.period.localeCompare(b.period));
};

const getRevenueAnalytics = (type) => buildRevenueAnalytics(
    { status: "delivered" },
    type
);

const getOrderAnalytics = async () => {
    const statuses = ["pending", "confirmed", "shipped", "delivered", "cancelled"];
    const counts = {};

    await Promise.all(statuses.map(async (status) => {
        counts[status] = await Order.count({ where: { status } });
    }));

    return counts;
};

const getTopSellers = async (limitValue) => {
    const limit = Math.min(Math.max(Number(limitValue) || 10, 1), 50);
    const orders = await Order.findAll({
        where: { status: "delivered" },
        include: [
            {
                model: Store,
                as: "store",
                include: [
                    {
                        model: User,
                        as: "owner",
                        attributes: ["id", "full_name", "email"],
                    },
                ],
            },
        ],
    });

    const sellerMap = new Map();
    orders.forEach((order) => {
        const current = sellerMap.get(order.store_id) || {
            store: order.store,
            totalOrders: 0,
            totalRevenue: 0,
        };
        current.totalOrders += 1;
        current.totalRevenue += Number(order.final_amount || 0);
        sellerMap.set(order.store_id, current);
    });

    return Array.from(sellerMap.values())
        .sort((a, b) => b.totalRevenue - a.totalRevenue)
        .slice(0, limit);
};

const getTopProducts = async (limitValue) => {
    const limit = Math.min(Math.max(Number(limitValue) || 10, 1), 50);
    const items = await OrderItem.findAll({
        include: [
            {
                model: Order,
                as: "order",
                where: { status: "delivered" },
                attributes: ["id", "status"],
            },
            { model: Product, as: "product" },
        ],
    });

    const productMap = new Map();
    items.forEach((item) => {
        const current = productMap.get(item.product_id) || {
            product: item.product,
            totalQuantity: 0,
            totalRevenue: 0,
        };
        current.totalQuantity += Number(item.quantity || 0);
        current.totalRevenue += Number(item.subtotal || 0);
        productMap.set(item.product_id, current);
    });

    return Array.from(productMap.values())
        .sort((a, b) => b.totalQuantity - a.totalQuantity)
        .slice(0, limit);
};

module.exports = {
    getSellers,
    findSellerById,
    updateSellerStatus,
    getUsers,
    findCustomerById,
    updateUserStatus,
    getProducts,
    findProductById,
    updateProductStatus,
    deleteProduct,
    getOrders,
    findOrderById,
    updateOrderStatus,
    getDashboardSummary,
    getRevenueAnalytics,
    getOrderAnalytics,
    getTopSellers,
    getTopProducts,
};
