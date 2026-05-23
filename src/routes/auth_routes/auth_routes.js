
const express = require("express");
const { validateRequest } = require("../../middlewares/middleware");
const { signUpSchema, verifyEmailSchema, resendOtpSchema } = require("../../validations/auth_validation");
const authController = require("../../controllers/auth/auth_controller");
const { wrapAsync } = require("../../utils/wrap_async");
const router = express.Router();


router.post("/signup", validateRequest(signUpSchema), wrapAsync(authController.signUpUser));
router.post("/verify-email", validate(verifyEmailSchema), verifyEmail);
router.post("/resend-otp", validate(resendOtpSchema), resendOtp);
module.exports = router;



