const Joi = require("joi");

const id = Joi.number().integer().positive().required();

const paginationQuery = {
    page: Joi.number().integer().min(1),
    limit: Joi.number().integer().min(1).max(100),
};

const revenueTypeQuery = Joi.object({
    type: Joi.string().valid("daily", "weekly", "monthly", "yearly"),
});

const topLimitQuery = Joi.object({
    limit: Joi.number().integer().min(1).max(50),
});

const sellerListQuery = Joi.object({
    ...paginationQuery,
    status: Joi.string().valid("pending", "approved", "rejected", "blocked"),
});

const userListQuery = Joi.object({
    ...paginationQuery,
    status: Joi.string().valid("active", "blocked", "deleted"),
});

const productListQuery = Joi.object({
    ...paginationQuery,
    status: Joi.string().valid(
        "draft",
        "active",
        "inactive",
        "pending",
        "approved",
        "rejected",
        "out_of_stock"
    ),
    search: Joi.string().trim().min(1).max(100),
});

const sellerProductListQuery = Joi.object({
    ...paginationQuery,
    status: Joi.string().valid(
        "draft",
        "active",
        "inactive",
        "pending",
        "approved",
        "rejected",
        "out_of_stock"
    ),
});

const orderListQuery = Joi.object({
    ...paginationQuery,
    status: Joi.string().valid(
        "pending",
        "confirmed",
        "processing",
        "shipped",
        "out_for_delivery",
        "delivered",
        "cancelled",
        "returned",
        "refunded"
    ),
});

const reviewsListQuery = Joi.object({
    ...paginationQuery,
});

const sellerIdParams = Joi.object({
    sellerId: id,
});

const userIdParams = Joi.object({
    userId: id,
});

const productIdParams = Joi.object({
    productId: id,
});

const orderIdParams = Joi.object({
    orderId: id,
});

const adminOrderStatusSchema = Joi.object({
    status: Joi.string()
        .valid(
            "pending",
            "confirmed",
            "processing",
            "shipped",
            "out_for_delivery",
            "delivered",
            "cancelled",
            "returned",
            "refunded"
        )
        .required(),
});

const sellerOrderStatusSchema = Joi.object({
    status: Joi.string()
        .valid("confirmed", "processing", "shipped", "delivered")
        .required(),
});

module.exports = {
    sellerListQuery,
    userListQuery,
    productListQuery,
    sellerProductListQuery,
    orderListQuery,
    revenueTypeQuery,
    topLimitQuery,
    reviewsListQuery,
    sellerIdParams,
    userIdParams,
    productIdParams,
    orderIdParams,
    adminOrderStatusSchema,
    sellerOrderStatusSchema,
};
