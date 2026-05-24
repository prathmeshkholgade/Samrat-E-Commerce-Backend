const Joi = require("joi");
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



const emailSchema = Joi.object({
    email: Joi.string().email().required().messages({
        "string.email": "Please enter a valid email",
        "any.required": "Email is required",
    }),
});


const storeSchema = Joi.object({
    store_name: Joi.string().min(2).max(100).required().messages({
        "string.min": "Store name must be at least 2 characters",
        "string.max": "Store name cannot exceed 100 characters",
        "any.required": "Store name is required",
    }),
    description: Joi.string().max(1000).optional().allow("").messages({
        "string.max": "Description cannot exceed 1000 characters",
    }),
});

const loginSchema = Joi.object({
    email: Joi.string().email().required().messages({
        "string.email": "Please enter a valid email",
        "any.required": "Email is required",
    }),
    password: Joi.string().min(6).required(),
});

module.exports = {
    signUpSchema,
    verifyEmailSchema,
    // resendOtpSchema,
    storeSchema,
    loginSchema,
    emailSchema
};