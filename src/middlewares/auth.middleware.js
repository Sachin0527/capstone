const jwt = require("jsonwebtoken")
const tokenBlacklistModel = require("../models/blacklist.model")
const asyncWrapper = require('../utils/asyncWrapper')
const ApiError = require('../utils/ApiError')

const authUser = asyncWrapper(async (req, res, next) => {

    const token = req.cookies.token

    if (!token) {
        throw ApiError.unauthorized("Token not provided.")
    }

    const isTokenBlacklisted = await tokenBlacklistModel.findOne({
        token
    })

    if (isTokenBlacklisted) {
        throw ApiError.unauthorized("Token is invalid")
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET)

        req.user = decoded

        next()

    } catch (err) {
        throw ApiError.unauthorized("Invalid token.")
    }

})


module.exports = { authUser }