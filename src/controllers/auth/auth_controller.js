const ExpressError = require("../../utils/express_error");
const { User, OtpVerification, Store } = require("../../models")
const { generateToken, responseHandler, getHashedValue, compareValue } = require("../../utils/helper");
const sendMaill = require("../../config/mailer");
const slugify = require("slugify");
const { createAndSendOtp, verifyOtp } = require("../../services/auth_service");
const jwt = require("jsonwebtoken");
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
        onboarding_step: role == "seller" ? 1 : 0,
    });
    await createAndSendOtp({
        user,
        type: "email_verification",
    });
    const token = generateToken(user.id, user.role, user.email);
    if (user.role == "customer") {
        return responseHandler(res, 201, true, "OTP sent successfully to your email", {
            fullName: user.fullName,
            role: user.role,
            token
        });
    } else {
        return responseHandler(res, 201, true, "OTP sent successfully to your email", {
            fullName: user.fullName,
            token,
            role: user.role,
            step: user.onboarding_step
        });
    }
};

// verify user email after signup
const verifyEmail = async (req, res, next) => {
    const { email, otp } = req.body;

    const user = await User.findOne({ where: { email } });
    if (!user) {
        return next(new ExpressError("User not found", 404));
    }

    if (user.is_verified) {
        return next(new ExpressError("Email already verified", 400));
    }


    await verifyOtp({
        user,
        otp,
        type: "email_verification",
    });
    user.update({ is_verified: true, onboarding_step: 2 });


    if (user.role === "customer") {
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
            step: 2, // next step  store setup
        });
    }
};

// re-send otp for signup and login screen
const resendOtp = async (req, res, next) => {
    const { email } = req.body;

    const user = await User.findOne({ where: { email } });
    if (!user) {
        return next(new ExpressError("User not found", 404));
    }

    if (user.is_verified) {
        return next(new ExpressError("Email already verified", 400));
    }

    await createAndSendOtp({
        user,
        type: "email_verification",
    });

    return responseHandler(res, 200, true, "New OTP sent to your email", {
        email,
    });
};

const createStore = async (req, res, next) => {
    const {
        store_name,
        description,
    } = req.body;

    const user_id = req.user.userId;

    if (req.user.role !== "seller") {
        return next(new ExpressError("Only sellers can create a store", 403));
    }


    const existingStore = await Store.findOne({ where: { user_id } });
    if (existingStore) {
        return next(new ExpressError("You already have a store", 409));
    }


    const nameExists = await Store.findOne({ where: { store_name } });
    if (nameExists) {
        return next(new ExpressError("Store name already taken", 409));
    }


    let store_slug = slugify(store_name, { lower: true, strict: true });


    const slugExists = await Store.findOne({ where: { store_slug } });
    if (slugExists) {
        store_slug = `${store_slug}-${Date.now()}`;
    }


    let logo = null;
    let banner = null;

    // if (req.files?.logo?.[0]) {
    //     const uploaded = await uploadToS3(req.files.logo[0], `stores/${user_id}/logo`);
    //     logo = uploaded.url;
    // }

    // if (req.files?.banner?.[0]) {
    //     const uploaded = await uploadToS3(req.files.banner[0], `stores/${user_id}/banner`);
    //     banner = uploaded.url;
    // }


    const store = await Store.create({
        user_id,
        store_name,
        store_slug,
        description: description || null,
        logo,
        banner,
        status: "pending", // admin must approve
    });

    return responseHandler(res, 201, true, "Store created successfully. Pending admin approval.", {
        id: store.id,
        store_name: store.store_name,
        store_slug: store.store_slug,
        logo: store.logo,
        banner: store.banner,
        status: store.status,
        step: 3, // next onboarding step
    });
};

const login = async (req, res, next) => {
    const { email, password } = req.body;

    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({
        where: { email: normalizedEmail },
    });

    if (!user) {
        return next(
            new ExpressError(
                "Invalid email or password",
                401
            )
        );
    }

    const isMatch = await compareValue(
        password,
        user.password
    );

    if (!isMatch) {
        return next(
            new ExpressError(
                "Invalid email or password",
                401
            )
        );
    }

    // account blocked
    if (user.status !== "active") {
        return next(
            new ExpressError(
                "Your account is inactive",
                403
            )
        );
    }

    // generate token
    const token = generateToken(
        user.id,
        user.role,
        user.email
    );

    // email not verified
    if (!user.is_verified) {
        await createAndSendOtp({
            user,
            type: "email_verification",
        });
        return responseHandler(
            res,
            200,
            true,
            "Email verification pending. OTP sent successfully.",
            {
                token,
                isVerified: false,
                role: user.role,
                fullName: user.full_name,
                onboarding_step:
                    user.role === "seller"
                        ? user.onboarding_step
                        : 0,
            }
        );
    }
    return responseHandler(
        res,
        200,
        true,
        "Login successful",
        {
            token,
            isVerified: true,
            role: user.role,
            fullName: user.full_name,
            onboarding_step:
                user.role === "seller"
                    ? user.onboarding_step
                    : 0,
        }
    );
};


const forgotPassword = async (
    req,
    res,
    next
) => {
    const { email } = req.body;
    const normalizedEmail =
        email.trim().toLowerCase();
    const user = await User.findOne({
        where: {
            email: normalizedEmail,
        },
    });

    if (!user) {
        return next(
            new ExpressError(
                "User not found",
                404
            )
        );
    }

    await createAndSendOtp({
        user,
        type: "forgot_password",
    });

    return responseHandler(
        res,
        200,
        true,
        "OTP sent successfully"
    );
};

const verifyForgotPasswordOtp = async (
    req,
    res,
    next
) => {
    const { email, otp } = req.body;

    const normalizedEmail =
        email.trim().toLowerCase();

    const user = await User.findOne({
        where: {
            email: normalizedEmail,
        },
    });

    if (!user) {
        return next(
            new ExpressError(
                "User not found",
                404
            )
        );
    }

    await verifyOtp({
        user,
        otp,
        type: "forgot_password",
    });

    // temporary reset token
    const resetToken = jwt.sign(
        {
            userId: user.id,
            purpose: "reset_password",
        },
        process.env.JWT_SECRET,
        {
            expiresIn: "10m",
        }
    );

    return responseHandler(
        res,
        200,
        true,
        "OTP verified successfully",
        {
            resetToken,
        }
    );


};
const resendOtpOfForgotPassword = async (req, res, next) => {
    const { email } = req.body;

    const user = await User.findOne({ where: { email } });
    if (!user) {
        return next(new ExpressError("User not found", 404));
    }

    await createAndSendOtp({
        user,
        type: "forgot_password",
    });

    return responseHandler(res, 200, true, "New OTP sent to your email", {
        email,
    });
};

const resetPassword = async (
    req,
    res,
    next
) => {

    const {
        reset_token,
        new_password,
    } = req.body;

    if (!reset_token) {
        return next(
            new ExpressError(
                "Reset token is required",
                400
            )
        );
    }


    const decoded = jwt.verify(
        reset_token,
        process.env.JWT_SECRET
    );

    // validate purpose
    if (
        decoded.purpose !==
        "reset_password"
    ) {
        return next(
            new ExpressError(
                "Invalid reset token",
                401
            )
        );
    }

    const user = await User.findByPk(
        decoded.userId
    );

    if (!user) {
        return next(
            new ExpressError(
                "User not found",
                404
            )
        );
    }

    // prevent same password
    const isSamePassword =
        await compareValue(
            new_password,
            user.password
        );

    if (isSamePassword) {
        return next(
            new ExpressError(
                "New password cannot be same as old password",
                400
            )
        );
    }

    // hash new password
    const hashedPassword =
        await getHashedValue(
            new_password
        );

    await user.update({
        password: hashedPassword,
    });

    return responseHandler(
        res,
        200,
        true,
        "Password reset successful"
    );


};


module.exports = { signUpUser, verifyEmail, resendOtp, createStore, login, forgotPassword, verifyForgotPasswordOtp, resetPassword, resendOtpOfForgotPassword };