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

const sellerSignupSchema = Joi.object({
    full_name: Joi.string().min(3).max(100).required(),
    email: Joi.string().email().required(),
    phone: Joi.string().min(10).max(15).required(),
    password: Joi.string().min(6).required(),
    store_name: Joi.string().min(2).max(100).required(),
    business_name: Joi.string().min(2).max(100).required(),
    business_type: Joi.string().valid("Individual", "Proprietorship", "Partnership", "LLP", "Private Limited", "Public Limited", "Other").required(),
    gst_number: Joi.string().length(15).optional().allow(null, ""),
    pan_number: Joi.string().length(10).required(),
});

const storeDetailsSchema = Joi.object({
    store_description: Joi.string().max(1000).optional().allow(""),
    description: Joi.string().max(1000).optional().allow(""),
    business_category: Joi.string().required(),
    store_support_email: Joi.string().email().required(),
    store_support_phone: Joi.string().min(10).max(15).required(),
    business_website: Joi.string().uri().optional().allow(null, ""),
}).unknown(true);

const bankDetailsSchema = Joi.object({
    account_holder_name: Joi.string().min(3).max(100).required(),
    bank_name: Joi.string().min(2).max(100).required(),
    account_number: Joi.string().min(5).max(30).required(),
    ifsc_code: Joi.string().length(11).required(),
});

module.exports = {
    signUpSchema,
    verifyEmailSchema,
    // resendOtpSchema,
    storeSchema,
    loginSchema,
    emailSchema,
    sellerSignupSchema,
    storeDetailsSchema,
    bankDetailsSchema
};