const {
    Address,
} = require("../../models");
const ExpressError = require(
    "../../utils/express_error"
);
const {
    responseHandler,
} = require("../../utils/helper");



const addAddress = async (
    req,
    res,
    next
) => {

    const {
        name,
        phone,
        pincode,
        state,
        city,
        house_no,
        area,
        landmark,
        type,
        is_default,
    } = req.body;


    if (is_default) {
        await Address.update(
            {
                is_default: false,
            },
            {
                where: {
                    user_id: req.user.userId,
                }
            }
        );

    }

    const address = await Address.create({

        user_id: req.user.userId,

        name,
        phone,
        pincode,
        state,
        city,
        house_no,
        area,
        landmark,
        type,

        is_default,

    });

    return responseHandler(
        res,
        201,
        true,
        "Address added successfully",
        address
    );

};



const getAddresses = async (
    req,
    res,
    next
) => {

    const addresses = await Address.findAll({

        where: {
            user_id: req.user.userId,
        },
        attributes: {
            exclude: ["updatedAt", ""]
        },

        order: [
            ["is_default", "DESC"],
            ["id", "DESC"],
        ],

    });

    return responseHandler(
        res,
        200,
        true,
        "Addresses fetched successfully",
        addresses
    );

};



const updateAddress = async (
    req,
    res,
    next
) => {

    const address = await Address.findOne({

        where: {
            id: req.params.id,
            user_id: req.user.userId,
        }

    });

    if (!address) {
        return next(new ExpressError(
            "Address not found",
            404
        ));
    }

    const {
        is_default,
    } = req.body;

    if (is_default) {

        await Address.update(
            {
                is_default: false,
            },
            {
                where: {
                    user_id: req.user.userId,
                }
            }
        );

    }

    await address.update(req.body);

    return responseHandler(
        res,
        200,
        true,
        "Address updated successfully",
        address
    );

};



const deleteAddress = async (
    req,
    res,
    next
) => {

    const address = await Address.findOne({

        where: {
            id: req.params.id,
            user_id: req.user.userId,
        }

    });

    if (!address) {
        return next(new ExpressError(
            "Address not found",
            404
        ));
    }

    await address.destroy();

    return responseHandler(
        res,
        200,
        true,
        "Address deleted successfully"
    );

};



module.exports = {
    addAddress,
    getAddresses,
    updateAddress,
    deleteAddress,
};