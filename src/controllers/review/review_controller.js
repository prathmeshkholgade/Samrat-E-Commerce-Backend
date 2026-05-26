const {
    Review,
    Product,
    Order,
    OrderItem,
    User,
} = require("../../models");

const { fn, col } = require("sequelize");

const ExpressError = require(
    "../../utils/express_error"
);

const {
    responseHandler,
} = require("../../utils/helper");
const { recalculateProductRating } = require("../../services/product_service");







const addReview = async (
    req,
    res,
    next
) => {

    const {
        product_id,
        order_id,
        rating,
        review,
    } = req.body;

    const order = await Order.findOne({

        where: {
            id: order_id,
            user_id: req.user.userId,
            status: "delivered",
        }

    });

    if (!order) {
        return next(new ExpressError(
            "Delivered order not found",
            404
        ));
    }

    const orderItem =
        await OrderItem.findOne({

            where: {
                order_id,
                product_id,
            }

        });

    if (!orderItem) {
        return next(new ExpressError(
            "Product not found in order",
            404
        ));
    }

    const existingReview =
        await Review.findOne({

            where: {
                user_id: req.user.userId,
                product_id,
            }

        });

    if (existingReview) {
        return next(new ExpressError(
            "Review already added"
        ));
    }

    const createdReview =
        await Review.create({

            user_id: req.user.userId,

            product_id,

            order_id,

            rating,

            review,

        });

    await recalculateProductRating(
        product_id
    );

    return responseHandler(
        res,
        201,
        true,
        "Review added successfully",
        createdReview
    );

};



const getProductReviews = async (
    req,
    res,
    next
) => {

    const reviews = await Review.findAll({

        where: {
            product_id: req.params.productId,
        },

        include: [
            {
                model: User,
                as: "user",
                attributes: [
                    "id",
                    "name",
                    "profile_image",
                ]
            }
        ],

        order: [
            ["id", "DESC"]
        ],

    });

    return responseHandler(
        res,
        200,
        true,
        "Reviews fetched successfully",
        reviews
    );

};



const updateReview = async (
    req,
    res,
    next
) => {

    const review = await Review.findOne({

        where: {
            id: req.params.id,
            user_id: req.user.userId,
        }

    });

    if (!review) {
        return next(new ExpressError(
            "Review not found",
            404
        ));
    }

    await review.update(req.body);

    await recalculateProductRating(
        review.product_id
    );

    return responseHandler(
        res,
        200,
        true,
        "Review updated successfully",
        review
    );

};



const deleteReview = async (
    req,
    res,
    next
) => {

    const review = await Review.findOne({

        where: {
            id: req.params.id,
            user_id: req.user.userId,
        }

    });

    if (!review) {
        return next(new ExpressError(
            "Review not found",
            404
        ));
    }

    const productId =
        review.product_id;

    await review.destroy();

    await recalculateProductRating(
        productId
    );

    return responseHandler(
        res,
        200,
        true,
        "Review deleted successfully"
    );

};



module.exports = {
    addReview,
    getProductReviews,
    updateReview,
    deleteReview,
};