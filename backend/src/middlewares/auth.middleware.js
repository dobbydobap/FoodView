const foodPartnerModel = require("../models/foodpartner.model")
const userModel = require("../models/user.model")
const jwt = require("jsonwebtoken");


async function authFoodPartnerMiddleware(req, res, next) {
    console.log('=== Auth Middleware Start ===');
    console.log('Cookies received:', req.cookies);
    
    const token = req.cookies.token;

    if (!token) {
        console.log('No token found in cookies');
        return res.status(401).json({
            message: "Please login first"
        });
    }

    try {
        console.log('Verifying token with secret');
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        console.log('Decoded token:', { id: decoded.id });

        const foodPartner = await foodPartnerModel.findById(decoded.id);
        if (!foodPartner) {
            console.log('No food partner found with ID:', decoded.id);
            return res.status(401).json({
                message: "Food partner not found"
            });
        }

        console.log('Food partner authenticated:', foodPartner._id);
        req.foodPartner = foodPartner;
        next();

    } catch (err) {
        console.error('Auth Middleware Error:', err);
        return res.status(401).json({
            message: "Invalid token",
            error: err.message
        });

    }

}

async function authUserMiddleware(req, res, next) {
    console.log('=== User Auth Middleware Start ===');
    console.log('Cookies received:', req.cookies);
    console.log('Headers:', req.headers);
    
    const token = req.cookies.token;

    if (!token) {
        return res.status(401).json({
            message: "Please login first"
        })
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET)

        const user = await userModel.findById(decoded.id);

        req.user = user

        next()

    } catch (err) {

        return res.status(401).json({
            message: "Invalid token"
        })

    }

}

module.exports = {
    authFoodPartnerMiddleware,
    authUserMiddleware
}