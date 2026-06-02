
const express = require("express");
const router = express.Router();
const {
    verifyUser,
    isCustomer,
    validateRequest,
} = require("../../middlewares/middleware");

const addressController = require(
    "../../controllers/address/address_controller"
);
const { updateAddressSchema, addAddressSchema } = require("../../validations/product_validation");

router.use(
    verifyUser,
    isCustomer
);

router.post(
    "/add",
    validateRequest(addAddressSchema),
    addressController.addAddress
);

router.get(
    "/",
    addressController.getAddresses
);

router.patch(
    "/:id",
    validateRequest(updateAddressSchema),
    addressController.updateAddress
);

router.delete(
    "/:id",
    addressController.deleteAddress
);

module.exports = router;