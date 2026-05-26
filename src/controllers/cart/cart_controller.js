// controllers/cart/cart_controller.js

const {
    Cart,
    CartItem,
    Product,
    Store,
} = require("../../models");

const ExpressError = require("../../utils/express_error");
const { responseHandler } = require("../../utils/helper");



const recalculateCart = async (cartId) => {

    const items = await CartItem.findAll({
        where: { cartId },
    });

    let subtotal = 0;

    for (const item of items) {
        subtotal += Number(item.totalAmount);
    }

    await Cart.update(
        {
            subtotalAmount: subtotal,
            totalAmount: subtotal,
        },
        {
            where: { id: cartId },
        }
    );
};



const addToCart = async (req, res, next) => {
    const {
        productId,
        quantity = 1,
        selectedVariant,
    } = req.body;

    if (!productId) {
        return next(new ExpressError("please provide product id"));
    }

    const product = await Product.findOne({
        where: {
            id: productId,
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

    if (product.stock < quantity) {
        return next(new ExpressError(
            "Insufficient stock",
            400
        ));
    }

    // Find or create cart
    let cart = await Cart.findOne({
        where: {
            userId: req.user.userId,
            // status: "active",
        }
    });

    if (!cart) {
        cart = await Cart.create({
            userId: req.user.userId,
            ipAddress: req.ip,
            lastActivityAt: new Date(),
        });
    }

    // check existing item
    let cartItem = await CartItem.findOne({
        where: {
            cartId: cart.id,
            productId,
        }
    });

    const finalPrice =
        product.discount_price || product.price;

    if (cartItem) {

        const updatedQuantity =
            cartItem.quantity + quantity;

        if (updatedQuantity > product.stock) {
            return next(new ExpressError(
                "Insufficient stock",
                400
            ));
        }

        cartItem.quantity = updatedQuantity;

        cartItem.totalAmount =
            updatedQuantity * finalPrice;

        await cartItem.save();

    } else {

        cartItem = await CartItem.create({

            cartId: cart.id,
            productId,
            storeId: product.store_id,

            quantity,

            priceAtAdd: finalPrice,

            originalPrice: product.price,

            discountAmount:
                Number(product.price) -
                Number(finalPrice),

            totalAmount:
                quantity * finalPrice,

            selectedVariant,

            productSnapshot: {
                name: product.name,
                slug: product.slug,
                thumbnail: product.thumbnail,
            },

        });

    }

    await recalculateCart(cart.id);

    return responseHandler(
        res,
        200,
        true,
        "Product added to cart",
        cartItem
    );

};


const getCart = async (req, res, next) => {


    const cart = await Cart.findOne({

        where: {
            userId: req.user.userId,
            // status: "active",
        },
        attributes: [],

        include: [
            {
                model: CartItem,
                as: "items",
                include: [
                    {
                        model: Product,
                        as: "product",
                    },
                    {
                        model: Store,
                        as: "store",
                    }
                ]
            }
        ]

    });

    return responseHandler(
        res,
        200,
        true,
        "Cart fetched successfully",
        cart
    );


};



const updateCartItem = async (
    req,
    res,
    next
) => {

    const { quantity } = req.body;

    const cartItem = await CartItem.findByPk(
        req.params.id,
        {
            include: [
                {
                    model: Product,
                    as: "product",
                }
            ]
        }
    );

    if (!cartItem) {
        return next(new ExpressError(
            "Cart item not found",
            404
        ));
    }

    if (
        quantity > cartItem.product.stock
    ) {
        return next(new ExpressError(
            "Insufficient stock",
            400
        ));
    }

    cartItem.quantity = quantity;

    cartItem.totalAmount =
        quantity * cartItem.priceAtAdd;

    await cartItem.save();

    await recalculateCart(
        cartItem.cartId
    );

    return responseHandler(
        res,
        200,
        true,
        "Cart updated successfully",
        cartItem
    );


};



const removeCartItem = async (
    req,
    res,
    next
) => {
    const cartItem = await CartItem.findByPk(
        req.params.id
    );

    if (!cartItem) {
        return next(new ExpressError(
            "Cart item not found",
            404
        ));
    }

    const cartId = cartItem.cartId;

    await cartItem.destroy();

    await recalculateCart(cartId);

    return responseHandler(
        res,
        200,
        true,
        "Item removed from cart"
    );
};

const clearCart = async (
    req,
    res,
    next
) => {
    const cart = await Cart.findOne({
        where: {
            userId: req.user.userId,
            // status: "active",
        }
    });

    if (!cart) {
        return next(new ExpressError(
            "Cart not found",
            404
        ));
    }

    await CartItem.destroy({
        where: {
            cartId: cart.id,
        }
    });

    await recalculateCart(cart.id);

    return responseHandler(
        res,
        200,
        true,
        "Cart cleared successfully"
    );


};


module.exports = {
    addToCart,
    getCart,
    updateCartItem,
    removeCartItem,
    clearCart,
};