const {
    Store,
    Product,
    Category,
    ProductImage,
    Order,
    OrderItem,
    Address,
    Review,
    User,
} = require("../models");
const ExpressError = require("../utils/express_error");

const SELLER_ORDER_FLOW = [
    "pending",
    "confirmed",
    "processing",
    "shipped",
    "delivered",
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

const getSellerStore = async (userId) => {
    const store = await Store.findOne({
        where: {
            user_id: userId,
        },
    });

    if (!store) {
        throw new ExpressError("Seller store not found", 404);
    }

    return store;
};

const orderInclude = [
    {
        model: User,
        as: "user",
        attributes: ["id", "full_name", "email", "phone"],
    },
    { model: Address, as: "address" },
    {
        model: OrderItem,
        as: "items",
        include: [{ model: Product, as: "product" }],
    },
];

const getDashboardSummary = async (sellerId) => {
    const store = await getSellerStore(sellerId);

    const [
        totalProducts,
        totalOrders,
        deliveredOrders,
        pendingOrders,
        completedOrders,
    ] = await Promise.all([
        Product.count({ where: { user_id: sellerId } }),
        Order.count({ where: { store_id: store.id } }),
        Order.findAll({
            where: {
                store_id: store.id,
                status: "delivered",
            },
            attributes: ["final_amount"],
            raw: true,
        }),
        Order.count({
            where: {
                store_id: store.id,
                status: "pending",
            },
        }),
        Order.count({
            where: {
                store_id: store.id,
                status: "delivered",
            },
        }),
    ]);

    const totalRevenue = deliveredOrders.reduce(
        (sum, order) => sum + Number(order.final_amount || 0),
        0
    );

    return {
        totalProducts,
        totalOrders,
        totalRevenue,
        pendingOrders,
        completedOrders,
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

const getRevenueAnalytics = async (sellerId, type) => {
    const store = await getSellerStore(sellerId);
    const revenueType = normalizeRevenueType(type);

    const orders = await Order.findAll({
        where: {
            store_id: store.id,
            status: "delivered",
        },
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

const getOrders = async (sellerId, query) => {
    const store = await getSellerStore(sellerId);
    const { page, limit, offset } = getPagination(query);
    const where = { store_id: store.id };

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

const findSellerOrderById = async (sellerId, orderId, withDetails = true) => {
    const store = await getSellerStore(sellerId);
    const order = await Order.findOne({
        where: {
            id: orderId,
            store_id: store.id,
        },
        include: withDetails ? orderInclude : undefined,
    });

    if (!order) {
        throw new ExpressError("Order not found", 404);
    }

    return order;
};

const updateOrderStatus = async (sellerId, orderId, status) => {
    if (!SELLER_ORDER_FLOW.includes(status)) {
        throw new ExpressError("Seller is not allowed to set this order status", 400);
    }

    const order = await findSellerOrderById(sellerId, orderId, false);
    const currentIndex = SELLER_ORDER_FLOW.indexOf(order.status);
    const nextIndex = SELLER_ORDER_FLOW.indexOf(status);

    if (currentIndex === -1 || nextIndex !== currentIndex + 1) {
        throw new ExpressError("Invalid seller order status transition", 400);
    }

    await order.update({ status });
    return order;
};

const getOrderStatistics = async (sellerId) => {
    const store = await getSellerStore(sellerId);
    const statuses = ["pending", "confirmed", "shipped", "delivered", "cancelled"];
    const statistics = {};

    await Promise.all(statuses.map(async (status) => {
        statistics[status] = await Order.count({
            where: {
                store_id: store.id,
                status,
            },
        });
    }));

    return statistics;
};

const getProducts = async (sellerId, query) => {
    const { page, limit, offset } = getPagination(query);
    const where = { user_id: sellerId };

    if (query.status) {
        where.status = query.status;
    }

    const products = await Product.findAndCountAll({
        where,
        include: [{ model: Category, attributes: ["id", "slug", "name"] }],
        limit,
        offset,
        distinct: true,
        order: [["createdAt", "DESC"]],
    });

    return paginatedResponse(products, page, limit, "products");
};

const findSellerProductById = async (sellerId, productId, withDetails = true) => {
    const product = await Product.findOne({
        where: {
            id: productId,
            user_id: sellerId,
        },
        include: withDetails
            ? [
                { model: ProductImage, as: "images" },
                { model: Category, attributes: ["id", "slug", "name"] },
            ]
            : undefined,
    });

    if (!product) {
        throw new ExpressError("Product not found", 404);
    }

    return product;
};

const getProductStatistics = async (sellerId) => {
    const where = { user_id: sellerId };

    const [
        totalProducts,
        activeProducts,
        inactiveProducts,
        outOfStockProducts,
    ] = await Promise.all([
        Product.count({ where }),
        Product.count({ where: { ...where, isActive: true } }),
        Product.count({ where: { ...where, isActive: false } }),
        Product.count({
            where: {
                ...where,
                stock: 0,
            },
        }),
    ]);

    return {
        totalProducts,
        activeProducts,
        inactiveProducts,
        outOfStockProducts,
    };
};

const getReviews = async (sellerId, query) => {
    const { page, limit, offset } = getPagination(query);

    const reviews = await Review.findAndCountAll({
        include: [
            {
                model: Product,
                as: "product",
                where: {
                    user_id: sellerId,
                },
            },
            {
                model: User,
                as: "user",
                attributes: ["id", "full_name", "email"],
            },
        ],
        limit,
        offset,
        distinct: true,
        order: [["id", "DESC"]],
    });

    return paginatedResponse(reviews, page, limit, "reviews");
};

const getReviewsByProduct = async (sellerId, productId) => {
    const product = await findSellerProductById(sellerId, productId, false);

    return Review.findAll({
        where: {
            product_id: product.id,
        },
        include: [
            {
                model: User,
                as: "user",
                attributes: ["id", "full_name", "email"],
            },
        ],
        order: [["id", "DESC"]],
    });
};

module.exports = {
    getSellerStore,
    getDashboardSummary,
    getRevenueAnalytics,
    getOrders,
    findSellerOrderById,
    updateOrderStatus,
    getOrderStatistics,
    getProducts,
    findSellerProductById,
    getProductStatistics,
    getReviews,
    getReviewsByProduct,
};
