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
} = require("../../middlewares/middleware");

const requestValidate = require(
    "../../middlewares/request_validate"
);

const {
    addReviewSchema,
    updateReviewSchema,
} = require(
    "../../validations/review_validation"
);

const reviewController = require(
    "../../controllers/review/review_controller"
);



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
    requestValidate(addReviewSchema),
    reviewController.addReview
);

router.patch(
    "/:id",
    requestValidate(updateReviewSchema),
    reviewController.updateReview
);

router.delete(
    "/:id",
    reviewController.deleteReview
);

module.exports = router;