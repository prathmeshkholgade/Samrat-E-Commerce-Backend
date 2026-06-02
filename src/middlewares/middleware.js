const ExpressError = require("../utils/express_error");
const { verifyToken } = require("../utils/helper");
const { Store } = require("../models");



const verifyUser = (req, res, next) => {
    try {
        let token = req.headers.authorization;
        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized - No token provided",
            });
        }
        if (token.startsWith("Bearer ")) {
            token = token.split(" ")[1]
        }

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized - No token provided",
            });
        }

        const decoded = verifyToken(token);
        req.user = decoded
        next()
    } catch (e) {
        next(e)
    }
}


const isSeller = (req, res, next) => {

    const { role } = req.user;

    if (role !== "seller") {
        return next(
            new ExpressError(
                "Only sellers can perform this operation",
                403
            )
        );
    }

    next();
};

const isAdmin = (req, res, next) => {

    const { role } = req.user;

    if (role !== "admin") {
        return next(
            new ExpressError(
                "Only admins can perform this operation",
                403
            )
        );
    }

    next();
};

const isCustomer = (req, res, next) => {

    const { role } = req.user;

    if (role !== "customer") {
        return next(
            new ExpressError(
                "Only customer can perform this operation",
                403
            )
        );
    }

    next();
};

const isApprovedSeller = async (req, res, next) => {
    try {
        const store = await Store.findOne({
            where: {
                user_id: req.user.userId,
            },
        });

        if (!store) {
            return next(new ExpressError("Seller store not found", 404));
        }

        if (store.status !== "approved") {
            return next(
                new ExpressError(
                    "Seller store is not approved by admin",
                    403
                )
            );
        }

        req.store = store;
        next();
    } catch (e) {
        next(e);
    }
};

const validateRequest = (schema) => {
    return (req, res, next) => {
        const { error } = schema.validate(req.body, {
            abortEarly: true, // only first error
            allowUnknown: false
        });

        if (error) {
            return res.status(400).json({
                success: false,
                message: error.details[0].message
            });
        }
        next();
    }
}

const validateQuery = (schema) => {
    return (req, res, next) => {
        const { error } = schema.validate(req.query, {
            abortEarly: true,
            allowUnknown: false,
        });

        if (error) {
            return res.status(400).json({
                success: false,
                message: error.details[0].message,
            });
        }

        next();
    };
};

const validateParams = (schema) => {
    return (req, res, next) => {
        const { error } = schema.validate(req.params, {
            abortEarly: true,
            allowUnknown: false,
        });

        if (error) {
            return res.status(400).json({
                success: false,
                message: error.details[0].message,
            });
        }

        next();
    };
};


module.exports = {
    verifyUser,
    validateRequest,
    validateQuery,
    validateParams,
    isSeller,
    isApprovedSeller,
    isCustomer,
    isAdmin,
};
