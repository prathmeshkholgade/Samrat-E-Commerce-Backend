
const sendMaill = require("../config/mailer");
const { OtpVerification } = require("../models");
const ExpressError = require("../utils/express_error");
const { generateOtp, getHashedValue, compareValue } = require("../utils/helper");
const createAndSendOtp = async ({
    user,
    type,
}) => {
    // invalidate old otp
    await OtpVerification.update(
        { is_used: true },
        {
            where: {
                user_id: user.id,
                type,
                is_used: false,
            },
        }
    );

    const otp = generateOtp();

    const hashedOtp =
        await getHashedValue(otp);

    await OtpVerification.create({
        user_id: user.id,
        otp: hashedOtp,
        type,
        expires_at: new Date(
            Date.now() + 5 * 60 * 1000
        ),
        is_used: false,
        attempts: 0,
    });

    await sendMaill(
        process.env.SMTP_USER_NAME,
        user.email,
        otp
    );
};

const verifyOtp = async ({
    user,
    otp,
    type,
}) => {

    const otpRecord =
        await OtpVerification.findOne({
            where: {
                user_id: user.id,
                type,
                is_used: false,
            },
            order: [["createdAt", "DESC"]],
        });

    if (!otpRecord) {
        throw new ExpressError(
            "OTP not found. Please request a new one",
            404
        );
    }

    if (
        new Date() >
        new Date(otpRecord.expires_at)
    ) {
        await otpRecord.update({
            is_used: true,
        });

        throw new ExpressError(
            "OTP has expired. Please request a new one",
            404
        );
    }

    if (otpRecord.attempts >= 5) {
        throw new ExpressError(
            "Too many attempts. Please request a new OTP",
            404

        );
    }

    const isMatch =
        await compareValue(
            otp,
            otpRecord.otp
        );

    if (!isMatch) {

        await otpRecord.update({
            attempts:
                otpRecord.attempts + 1,
        });

        throw new ExpressError(
            "Invalid OTP",
            404
        );
    }

    await otpRecord.update({
        is_used: true,
    });

    return true;
};

module.exports = {
    createAndSendOtp,
    verifyOtp
}