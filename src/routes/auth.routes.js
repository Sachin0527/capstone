const express = require('express')
const authRouter = express.Router()
const { registerController, loginController, logoutController, getProfileController, updatePasswordController } = require('../controller/auth.controller')
const { authUser } = require('../middlewares/auth.middleware')


authRouter.route('/register').post(registerController)
authRouter.route('/login').post(loginController)
authRouter.route('/logout').post(authUser, logoutController)
authRouter.route('/profile').get(authUser, getProfileController)
authRouter.route('/update-password').put(authUser, updatePasswordController)

module.exports = authRouter
