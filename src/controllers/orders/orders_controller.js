// controllers/order/order_controller.js

const {
    Cart,
    CartItem,
    Product,
    Order,
    OrderItem,
    Address,
    Store,
    sequelize,
} = require("../../models");

const ExpressError = require(
    "../../utils/express_error"
);

const {
    responseHandler,
} = require("../../utils/helper");



const placeOrder = async (
    req,
    res,
    next
) => {

    const {
        address_id,
        payment_method = "cod",
    } = req.body;

    if (!address_id) {
        return next(new ExpressError(
            "Please provide address id"
        ));
    }

    const address = await Address.findOne({
        where: {
            id: address_id,
            user_id: req.user.userId,
        }
    });

    if (!address) {
        return next(new ExpressError(
            "Address not found",
            404
        ));
    }

    const cart = await Cart.findOne({

        where: {
            userId: req.user.userId,
            status: "active",
        },

        include: [
            {
                model: CartItem,
                as: "items",
                include: [
                    {
                        model: Product,
                        as: "product",
                    }
                ]
            }
        ]

    });

    if (
        !cart ||
        !cart.items.length
    ) {
        return next(new ExpressError(
            "Cart is empty",
            400
        ));
    }

    const deliveryCharge = 0;
    const groupedItems = cart.items.reduce((groups, item) => {
        const storeId = item.storeId;

        if (!groups[storeId]) {
            groups[storeId] = [];
        }

        groups[storeId].push(item);
        return groups;
    }, {});

    for (const item of cart.items) {
        if (
            item.quantity >
            item.product.stock
        ) {
            return next(new ExpressError(
                `${item.product.name} stock not available`,
                400
            ));
        }
    }

    const createdOrders = await sequelize.transaction(async (transaction) => {
        const orders = [];

        for (const storeId of Object.keys(groupedItems)) {
            const storeItems = groupedItems[storeId];
            const totalAmount = storeItems.reduce(
                (sum, item) => sum + Number(item.totalAmount),
                0
            );
            const finalAmount =
                Number(totalAmount) +
                Number(deliveryCharge);

            const order = await Order.create({

                user_id: req.user.userId,

                store_id: storeId,

                address_id,

                total_amount: totalAmount,

                delivery_charge: deliveryCharge,

                final_amount: finalAmount,

                payment_method,

            }, { transaction });

            for (const item of storeItems) {

                await OrderItem.create({

                    order_id: order.id,

                    product_id: item.productId,

                    quantity: item.quantity,

                    price: item.priceAtAdd,

                    subtotal: item.totalAmount,

                }, { transaction });

                await item.product.update({

                    stock:
                        item.product.stock -
                        item.quantity,

                }, { transaction });

            }

            orders.push(order);
        }

        await CartItem.destroy({
            where: {
                cartId: cart.id,
            },
            transaction,
        });

        await cart.update({
            subtotalAmount: 0,
            totalAmount: 0,
            status: "ordered",
        }, { transaction });

        return orders;
    });

    return responseHandler(
        res,
        201,
        true,
        "Orders placed successfully",
        {
            totalOrders: createdOrders.length,
            orders: createdOrders,
        }
    );

};

const buyNow = async (
    req,
    res,
    next
) => {

    const {
        product_id,
        quantity = 1,
        address_id,
        payment_method = "cod",
    } = req.body;

    if (
        !product_id ||
        !address_id
    ) {
        return next(new ExpressError(
            "Please provide required fields"
        ));
    }

    const product = await Product.findOne({
        where: {
            id: product_id,
            status: "approved",
            isActive: true,
        }

    });

    if (!product) {
        return next(new ExpressError(
            "Product not found",
            404
        ));
    }

    if (
        quantity > product.stock
    ) {
        return next(new ExpressError(
            "Insufficient stock"
        ));
    }

    const address = await Address.findOne({
        where: {
            id: address_id,
            user_id: req.user.userId,
        }

    });

    if (!address) {
        return next(new ExpressError(
            "Address not found",
            404
        ));
    }

    const finalPrice =
        product.discount_price ||
        product.price;

    const subtotal =
        quantity * finalPrice;

    const deliveryCharge = 0;

    const finalAmount =
        subtotal + deliveryCharge;

    const order = await Order.create({
        user_id: req.user.userId,
        store_id: product.store_id,
        address_id,
        total_amount: subtotal,
        delivery_charge: deliveryCharge,
        final_amount: finalAmount,
        payment_method,
    });

    await OrderItem.create({
        order_id: order.id,
        product_id: product.id,
        quantity,
        price: finalPrice,
        subtotal,
    });

    await product.update({
        stock:
            product.stock - quantity,
    });

    return responseHandler(
        res,
        201,
        true,
        "Order placed successfully",
        order
    );

};

const getMyOrders = async (
    req,
    res,
    next
) => {

    const orders = await Order.findAll({

        where: {
            user_id: req.user.userId,
        },

        include: [
            {
                model: OrderItem,
                as: "items",
                include: [
                    {
                        model: Product,
                        as: "product",
                    }
                ]
            },
            {
                model: Address,
                as: "address",
            },
            {
                model: Store,
                as: "store",
            }
        ],

        order: [
            ["id", "DESC"]
        ]

    });

    return responseHandler(
        res,
        200,
        true,
        "Orders fetched successfully",
        orders
    );

};



const getOrderDetails = async (
    req,
    res,
    next
) => {

    const order = await Order.findOne({

        where: {
            id: req.params.id,
            user_id: req.user.userId,
        },

        include: [
            {
                model: OrderItem,
                as: "items",
                include: [
                    {
                        model: Product,
                        as: "product",
                    }
                ]
            },
            {
                model: Address,
                as: "address",
            },
            {
                model: Store,
                as: "store",
            }
        ]

    });

    if (!order) {
        return next(new ExpressError(
            "Order not found",
            404
        ));
    }

    return responseHandler(
        res,
        200,
        true,
        "Order details fetched successfully",
        order
    );

};



const cancelOrder = async (
    req,
    res,
    next
) => {

    const order = await Order.findOne({

        where: {
            id: req.params.id,
            user_id: req.user.userId,
        }

    });

    if (!order) {
        return next(new ExpressError(
            "Order not found",
            404
        ));
    }

    if (
        order.status !== "pending"
    ) {
        return next(new ExpressError(
            "Only pending orders can be cancelled"
        ));
    }

    await order.update({
        status: "cancelled",
    });

    return responseHandler(
        res,
        200,
        true,
        "Order cancelled successfully",
        order
    );

};



module.exports = {
    placeOrder,
    getMyOrders,
    getOrderDetails,
    cancelOrder,
    buyNow
};
