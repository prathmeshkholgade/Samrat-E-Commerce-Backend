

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


module.exports = { updateProductSchema, createProductSchema }







