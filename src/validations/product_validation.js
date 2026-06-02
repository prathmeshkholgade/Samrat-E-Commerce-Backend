

const Joi = require("joi");


const createProductSchema = Joi.object({

    name: Joi.string()
        .min(2)
        .max(255)
        .required()
        .messages({
            "string.empty": "Product name is required",
        }),

    description: Joi.string()
        .allow("", null),

    price: Joi.number()
        .min(0)
        .required(),

    compareAtPrice: Joi.number()
        .min(0)
        .allow(null),

    discount_price: Joi.number()
        .min(0)
        .allow(null),

    stock: Joi.number()
        .integer()
        .min(0)
        .required(),

    categoryId: Joi.number()
        .integer()
        .required(),

    weight: Joi.number()
        .min(0)
        .allow(null),

    thumbnail: Joi.string()
        .uri()
        .allow("", null),

    images: Joi.array()
        .items(
            Joi.string().uri()
        )
        .default([]),

    metadata: Joi.object()
        .allow(null),

});

const updateProductSchema = Joi.object({

    name: Joi.string()
        .min(2)
        .max(255),

    description: Joi.string()
        .allow("", null),

    price: Joi.number()
        .min(0),

    compareAtPrice: Joi.number()
        .min(0)
        .allow(null),

    discount_price: Joi.number()
        .min(0)
        .allow(null),

    stock: Joi.number()
        .integer()
        .min(0),

    categoryId: Joi.number()
        .integer(),

    weight: Joi.number()
        .min(0)
        .allow(null),

    thumbnail: Joi.string()
        .uri()
        .allow("", null),

    images: Joi.array()
        .items(
            Joi.string().uri()
        ),

    metadata: Joi.object()
        .allow(null),

}).min(1);



const addAddressSchema = Joi.object({

    name: Joi.string()
        .trim()
        .required(),

    phone: Joi.string()
        .trim()
        .required(),

    pincode: Joi.string()
        .trim()
        .required(),

    state: Joi.string()
        .trim()
        .required(),

    city: Joi.string()
        .trim()
        .required(),

    house_no: Joi.string()
        .trim()
        .required(),

    area: Joi.string()
        .trim()
        .required(),

    landmark: Joi.string()
        .allow("", null),

    type: Joi.string()
        .valid(
            "home",
            "work",
            "other"
        )
        .default("home"),

    is_default: Joi.boolean()
        .default(false),

});


const updateAddressSchema = Joi.object({

    name: Joi.string().trim(),

    phone: Joi.string().trim(),

    pincode: Joi.string().trim(),

    state: Joi.string().trim(),

    city: Joi.string().trim(),

    house_no: Joi.string().trim(),

    area: Joi.string().trim(),

    landmark: Joi.string()
        .allow("", null),

    type: Joi.string().valid(
        "home",
        "work",
        "other"
    ),

    is_default: Joi.boolean(),

});

const addReviewSchema = Joi.object({

    product_id: Joi.number()
        .required(),

    order_id: Joi.number()
        .required(),

    rating: Joi.number()
        .min(1)
        .max(5)
        .required(),

    review: Joi.string()
        .allow("", null),

});


const updateReviewSchema = Joi.object({

    rating: Joi.number()
        .min(1)
        .max(5),

    review: Joi.string()
        .allow("", null),

});

module.exports = {
    updateProductSchema, createProductSchema, addAddressSchema,
    updateAddressSchema, updateProductSchema, addReviewSchema,updateReviewSchema
}







