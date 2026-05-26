const express = require("express");
const router = express.Router();
const { verifyUser, isSeller, validateRequest } = require("../../middlewares/middleware");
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
    validateRequest(createProductSchema),
    productController.createProduct
);
router.put(
    "/:id",
    verifyUser,
    isSeller,
    validateRequest(updateProductSchema),
    productController.updateProduct
);


router.delete(
    "/:id",
    verifyUser,
    isSeller,
    productController.deleteProduct
);
router.get("/:slug", productController.getSingleProduct)
router.get("/", productController.getProducts);
module.exports = router;
