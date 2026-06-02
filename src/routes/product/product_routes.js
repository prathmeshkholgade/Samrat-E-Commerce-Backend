const express = require("express");
const router = express.Router();
const {
    verifyUser,
    isSeller,
    isApprovedSeller,
    validateRequest,
} = require("../../middlewares/middleware");
const productController = require("../../controllers/products/product_controller");
const { updateProductSchema, createProductSchema } = require("../../validations/product_validation");


// Product Rating Aggregation
// In Product table add:
// average_rating
// total_reviews
router.post(
    "/",
    verifyUser,
    isSeller,
    isApprovedSeller,
    validateRequest(createProductSchema),
    productController.createProduct
);
router.put(
    "/:id",
    verifyUser,
    isSeller,
    isApprovedSeller,
    validateRequest(updateProductSchema),
    productController.updateProduct
);


router.delete(
    "/:id",
    verifyUser,
    isSeller,
    isApprovedSeller,
    productController.deleteProduct
);
router.get("/:slug", productController.getSingleProduct)
router.get("/", productController.getProducts);
module.exports = router;
