
const express = require("express");
const { validateRequest, verifyUser } = require("../../middlewares/middleware");
const { signUpSchema, verifyEmailSchema, resendOtpSchema, storeSchema, loginSchema } = require("../../validations/auth_validation");
const authController = require("../../controllers/auth/auth_controller");
const { wrapAsync } = require("../../utils/wrap_async");
const router = express.Router();


router.post("/signup", validateRequest(signUpSchema), wrapAsync(authController.signUpUser));
router.post("/verify-email", validateRequest(verifyEmailSchema), wrapAsync(authController.verifyEmail));
router.post("/resend-otp", validateRequest(resendOtpSchema), wrapAsync(authController.resendOtp));
router.post("/login", validateRequest(loginSchema), wrapAsync(authController.login));
router.post("/store", verifyUser, validateRequest(storeSchema), wrapAsync(authController.createStore));

module.exports = router;



