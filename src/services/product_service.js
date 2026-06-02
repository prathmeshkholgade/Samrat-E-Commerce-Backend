const {
    Review,
    Product,
} = require("../models");
const {fn,col} = require("sequelize");
const recalculateProductRating = async (
    productId
) => {

    const stats = await Review.findOne({

        where: {
            product_id: productId,
        },

        attributes: [
            [
                fn("AVG", col("rating")),
                "averageRating"
            ],
            [
                fn("COUNT", col("id")),
                "totalReviews"
            ],
        ],

        raw: true,

    });

    await Product.update(
        {
            average_rating:
                Number(
                    stats.averageRating || 0
                ).toFixed(2),

            total_reviews:
                stats.totalReviews || 0,
        },
        {
            where: {
                id: productId,
            }
        }
    );

};

module.exports = { recalculateProductRating }