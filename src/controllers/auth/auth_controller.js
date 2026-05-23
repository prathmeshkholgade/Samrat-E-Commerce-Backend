const ExpressError = require("../../utils/express_error");
const { User, OtpVerification, Store } = require("../../models")
const { generateToken, responseHandler, getHashedValue, generateOtp } = require("../../utils/helper");
const sendMaill = require("../../config/mailer");


const signUpUser = async (req, res, next) => {
    const {
        full_name,
        email,
        phone,
        password,
        role,
        store_name,
    } = req.body;

    const existingEmail = await User.findOne({
        where: { email },
    });
    if (existingEmail) {
        return next(new ExpressError("Email already registered", 409));
    }
    const existingPhone = await User.findOne({
        where: { phone },
    });
    if (existingPhone) {
        return next(new ExpressError("Phone number already registered", 409));
    }
    const hashedPassword = await getHashedValue(password);
    const user = await User.create({
        full_name,
        email,
        phone,
        password: hashedPassword,
        role,
        is_verified: false,
        status: "active",
    });

    const otp = generateOtp();
    const hashedOtp =
        await getHashedValue(otp);
    await OtpVerification.create({
        user_id: user.id,
        otp: hashedOtp,
        type: "email_verification",
        expires_at: new Date(
            Date.now() + 5 * 60 * 1000
        ),
        isUsed: false,
        attempts: 0,
    });

    await sendMaill(process.env.SMTP_USER_NAME, email, otp);
    if (user.role == "customer") {
        const token = generateToken(user.id, user.role, user.email);
        return responseHandler(res, 201, true, "OTP sent successfully to your email", {
            fullName: user.fullName,
            role: user.role,
            token
        });
    } else {
        return responseHandler(res, 201, true, "OTP sent successfully to your email", {
            fullName: user.fullName,
            role: user.role,
            step: 1
        });
    }
};


const verifyEmail = async (req, res, next) => {
    const { email, otp } = req.body;

    // ─── 1. Find user ─────────────────────────────────────
    const user = await User.findOne({ where: { email } });
    if (!user) {
        return next(new ExpressError("User not found", 404));
    }

    // ─── 2. Already verified? ─────────────────────────────
    if (user.is_verified) {
        return next(new ExpressError("Email already verified", 400));
    }

    // ─── 3. Find latest unused OTP for this user ──────────
    const otpRecord = await OtpVerification.findOne({
        where: {
            user_id: user.id,
            type: "email_verification",
            isUsed: false,
        },
        order: [["createdAt", "DESC"]], // latest OTP
    });

    if (!otpRecord) {
        return next(new ExpressError("OTP not found. Please request a new one", 404));
    }

    // ─── 4. Check expiry ──────────────────────────────────
    if (new Date() > new Date(otpRecord.expires_at)) {
        await otpRecord.update({ isUsed: true }); // invalidate expired OTP
        return next(new ExpressError("OTP has expired. Please request a new one", 410));
    }

    // ─── 5. Check max attempts (brute force protection) ───
    if (otpRecord.attempts >= 5) {
        return next(new ExpressError("Too many attempts. Please request a new OTP", 429));
    }

    // ─── 6. Verify OTP ────────────────────────────────────
    const isMatch = await compareHashedValue(otp, otpRecord.otp);
    if (!isMatch) {
        // Increment attempts on wrong OTP
        await otpRecord.update({ attempts: otpRecord.attempts + 1 });
        const remaining = 5 - (otpRecord.attempts + 1);
        return next(
            new ExpressError(
                `Invalid OTP. ${remaining} attempt${remaining === 1 ? "" : "s"} remaining`,
                400
            )
        );
    }

    // ─── 7. Mark OTP used + verify user (atomic) ──────────
    await Promise.all([
        otpRecord.update({ isUsed: true }),
        user.update({ is_verified: true }),
    ]);

    // ─── 8. Return response based on role ─────────────────
    if (user.role === "customer") {
        // Customer already got token at signup — just confirm verified
        return responseHandler(res, 200, true, "Email verified successfully", {
            fullName: user.full_name,
            role: user.role,
            isVerified: true,
        });
    } else {
        // Seller/Admin — move to next onboarding step
        return responseHandler(res, 200, true, "Email verified successfully", {
            fullName: user.full_name,
            role: user.role,
            isVerified: true,
            step: 2, // next step e.g. store setup
        });
    }
};


const resendOtp = async (req, res, next) => {
    const { email } = req.body;

    const user = await User.findOne({ where: { email } });
    if (!user) {
        return next(new ExpressError("User not found", 404));
    }

    if (user.is_verified) {
        return next(new ExpressError("Email already verified", 400));
    }

    await OtpVerification.update(
        { isUsed: true },
        {
            where: {
                user_id: user.id,
                type: "email_verification",
                isUsed: false,
            },
        }
    );

    const otp = generateOtp();
    const hashedOtp = await getHashedValue(otp);

    await OtpVerification.create({
        user_id: user.id,
        otp: hashedOtp,
        type: "email_verification",
        expires_at: new Date(Date.now() + 5 * 60 * 1000),
        isUsed: false,
        attempts: 0,
    });

    await sendMaill(process.env.SMTP_USER_NAME, email, otp);

    return responseHandler(res, 200, true, "New OTP sent to your email", {
        email,
    });
};

module.exports = { signUpUser, verifyEmail, resendOtp };