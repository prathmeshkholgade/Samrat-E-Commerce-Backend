const { Product, ProductImage, Store, Category } = require("../../models");
const ExpressError = require("../../utils/express_error");
const { Op } = require("sequelize");
const slugify = require("slugify");
const { responseHandler } = require("../../utils/helper");


const createProduct = async (req, res, next) => {
    const {
        name,
        description,
        price,
        compareAtPrice,
        stock,
        categoryId,
        weight,
        metadata,
        thumbnail,
        images,
        discount_price,
    } = req.body;

    const slug = slugify(name, {
        lower: true,
        strict: true,
    });
    const store = await Store.findOne({
        where: {
            user_id: req.user.userId
        },
        attributes: ["id"]
    });

    if (!store) {
        return next(new ExpressError("store not found", 404))
    }

    const product = await Product.create({
        user_id: req.user.userId,
        store_id: store.id,
        name,
        slug: `${slug}-${Date.now()}`,
        description,
        price,
        compareAtPrice,
        stock,
        categoryId,
        weight,
        metadata,
        discount_price,
        status: "pending",
    });

    return responseHandler(
        res,
        201,
        true,
        "Product created successfully",
        product
    );
};

const updateProduct = async (req, res, next) => {
    const product = await Product.findByPk(req.params.id);
    if (!product) {
        return next(new ExpressError("Product not found", 404));
    }

    // owner check
    if (product.user_id !== req.user.userId) {
        return next(new ExpressError("Unauthorized", 403));
    }

    await product.update(req.body);

    return responseHandler(
        res,
        200,
        true,
        "Product updated",
        product
    );


};

const deleteProduct = async (req, res, next) => {
    const product = await Product.findByPk(req.params.id);
    if (!product) {
        return next(new ExpressError("Product not found", 404));
    }
    if (product.user_id !== req.user.userId) {
        return next(new ExpressError("Unauthorized", 403));
    }
    await product.destroy();
    return responseHandler(
        res,
        200,
        true,
        "Product deleted"
    );
};

const getProducts = async (req, res, next) => {


    const {
        page = 1,
        limit = 10,
        search,
        categoryId,
    } = req.query;

    const offset = (page - 1) * limit;

    const where = {
        status: "approved",
        isActive: true,
    };

    if (search) {
        where.name = {
            [Op.like]: `%${search}%`,
        };
    }

    if (categoryId) {
        where.categoryId = categoryId;
    }

    const products = await Product.findAndCountAll({
        where,

        include: [
            {
                model: Category,
                attributes: ["id", "slug", "name"]
            }
        ],

        limit: Number(limit),
        offset: Number(offset),

        order: [["createdAt", "DESC"]],
    });

    return responseHandler(
        res,
        200,
        true,
        "Products fetched",
        {
            total: products.count,
            products: products.rows,
            currentPage: Number(page),
            totalPages: Math.ceil(products.count / limit),
        }
    );


};

const getSingleProduct = async (req, res, next) => {


    const product = await Product.findOne({
        where: {
            slug: req.params.slug,
            status: "approved",
        },


        include: [
            {
                model: ProductImage,
                as: "images",
            },
            {
                model: Category,
                attributes: ["id", "slug", "name"]
            }
        ]
    });

    if (!product) {
        return next(new ExpressError("Product not found", 404));
    }

    return responseHandler(
        res,
        200,
        true,
        "Product fetched",
        { product }
    );
};


module.exports = { getSingleProduct, getProducts, deleteProduct, updateProduct, createProduct }