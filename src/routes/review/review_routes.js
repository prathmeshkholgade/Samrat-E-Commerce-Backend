// 1. Only logged-in users can review
// 2. User can review only purchased products
// 3. User can review only after delivery
// 4. One user → one review per product
// 5. User can update their review later

const express = require("express");

const router = express.Router();

const {
    verifyUser,
    isCustomer,
    validateRequest,
} = require("../../middlewares/middleware");




const reviewController = require(
    "../../controllers/review/review_controller"
);
const { addReviewSchema, updateReviewSchema } = require("../../validations/product_validation");



router.get(
    "/product/:productId",
    reviewController.getProductReviews
);



router.use(
    verifyUser,
    isCustomer
);



router.post(
    "/add",
    validateRequest(addReviewSchema),
    reviewController.addReview
);

router.patch(
    "/:id",
    validateRequest(updateReviewSchema),
    reviewController.updateReview
);

router.delete(
    "/:id",
    reviewController.deleteReview
);

module.exports = router;