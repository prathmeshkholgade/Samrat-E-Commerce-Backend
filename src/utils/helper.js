const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const ExpressError = require("./express_error");

const generateToken = (userId, role, email) => {
    const token = jwt.sign({ userId, role, email }, process.env.JWT_SECRET, {
        expiresIn: "7d",
    });
    return token;
}

const getHashedValue = async (value) => {
    const hashed = await bcrypt.hash(value, 10);
    return hashed;
}
const generateOtp = (length = 6) => {
    let otp = "";

    for (let i = 0; i < length; i++) {
        otp += Math.floor(Math.random() * 10);
    }

    return otp;
};

const verifyToken = (token) => jwt.verify(token, process.env.JWT_SECRET);

const compareValue = async (value, hashedPassword) => {
    return await bcrypt.compare(value, hashedPassword);
}

const responseHandler = (res, status, success = true, message = "success", data = null,) => {
    const response = { status, success, message };
    if (data) response.data = data;
    return res.status(status).json(response);
}




module.exports = { generateToken, getHashedValue, verifyToken, compareValue, responseHandler, generateOtp };