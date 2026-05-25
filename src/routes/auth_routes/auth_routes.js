
const express = require("express");
const { validateRequest, verifyUser } = require("../../middlewares/middleware");
const { signUpSchema, verifyEmailSchema, storeSchema, loginSchema, emailSchema } = require("../../validations/auth_validation");
const authController = require("../../controllers/auth/auth_controller");
const { wrapAsync } = require("../../utils/wrap_async");
const router = express.Router();


router.post("/signup", validateRequest(signUpSchema), wrapAsync(authController.signUpUser));
router.post("/verify-email", validateRequest(verifyEmailSchema), wrapAsync(authController.verifyEmail));
router.post("/resend-otp", validateRequest(emailSchema), wrapAsync(authController.resendOtp));
router.post("/login", validateRequest(loginSchema), wrapAsync(authController.login));
router.post("/store", verifyUser, validateRequest(storeSchema), wrapAsync(authController.createStore));
router.post("/forgot-password", validateRequest(emailSchema), wrapAsync(authController.forgotPassword));
router.post("/verify-forgot-password-otp", validateRequest(verifyEmailSchema), wrapAsync(authController.verifyForgotPasswordOtp));
router.post("/reset-password", wrapAsync(authController.resetPassword));
router.post("/forgot-password-resend-otp", validateRequest(emailSchema), wrapAsync(authController.resendOtpOfForgotPassword));

module.exports = router;



