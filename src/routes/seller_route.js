const express = require("express");
const router = express.Router();
const { verifyUser, validateRequest } = require("../middlewares/middleware");
const { wrapAsync } = require("../utils/wrap_async");
const sellerAuthController = require("../controllers/auth/seller_auth_controller");
const { sellerSignupSchema, storeDetailsSchema, bankDetailsSchema } = require("../validations/auth_validation");
const upload = require("../middlewares/upload");

router.post(
    "/signup",
    validateRequest(sellerSignupSchema),
    wrapAsync(sellerAuthController.sellerSignup)
);

router.post(
    "/store-details",
    verifyUser,
    upload.fields([
        { name: "storeLogo", maxCount: 1 },
        { name: "storeBanner", maxCount: 1 }
    ]),
    validateRequest(storeDetailsSchema),
    wrapAsync(sellerAuthController.storeDetails)
);

router.post(
    "/bank-details",
    verifyUser,
    upload.fields([
        { name: "panCardDoc", maxCount: 1 },
        { name: "gstCertDoc", maxCount: 1 },
        { name: "businessRegDoc", maxCount: 1 },
        { name: "identityProofDoc", maxCount: 1 }
    ]),
    validateRequest(bankDetailsSchema),
    wrapAsync(sellerAuthController.bankDetailAndFileController)
);

module.exports = router;
