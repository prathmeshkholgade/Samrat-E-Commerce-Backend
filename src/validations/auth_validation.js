const signUpSchema = Joi.object({
    full_name: Joi.string()
        .trim()
        .min(3)
        .max(100)
        .required(),

    email: Joi.string()
        .email()
        .required(),

    phone: Joi.string()
        .min(10)
        .max(15)
        .required(),

    password: Joi.string()
        .min(6)
        .required(),

    role: Joi.string()
        .valid("customer", "seller")
        .required(),

    store_name: Joi.when("role", {
        is: "seller",
        then: Joi.string().required(),
        otherwise: Joi.optional(),
    }),
});



const verifyEmailSchema = Joi.object({
    email: Joi.string().email().required().messages({
        "string.email": "Please enter a valid email",
        "any.required": "Email is required",
    }),
    otp: Joi.string().length(6).pattern(/^\d+$/).required().messages({
        "string.length": "OTP must be 6 digits",
        "string.pattern.base": "OTP must contain only numbers",
        "any.required": "OTP is required",
    }),
});

const resendOtpSchema = Joi.object({
    email: Joi.string().email().required().messages({
        "string.email": "Please enter a valid email",
        "any.required": "Email is required",
    }),
});

module.exports = {
    signUpSchema,
    verifyEmailSchema,
    resendOtpSchema
};