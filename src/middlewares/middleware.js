const ExpressError = require("../utils/express_error");
const { verifyToken } = require("../utils/helper");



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


module.exports = { verifyUser, validateRequest, isSeller, isCustomer };
