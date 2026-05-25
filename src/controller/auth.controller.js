const userModel = require('../models/user.model')
const asyncWrapper = require('../utils/asyncWrapper')
const ApiError = require('../utils/ApiError')
const ApiResponse = require('../utils/ApiResponse')
const bcrypt = require('bcrypt')
const jwt = require("jsonwebtoken")

const generateToken = async (user) => {
  const token = jwt.sign({ id: user._id, username: user.username },
    process.env.JWT_SECRET,
    { expiresIn: "1d" });
  return token
}

const cookieOptions = {
  httpOnly: true,
  secure: true
}

/**
 * @name registerUserController
 * @description register a new user, expects username, email and password in the request body
 * @access Public
 */

const registerController = asyncWrapper(async (req, res) => {
  const { username, password, email } = req.body

  if (!username || !email || !password) {
    throw ApiError.badRequest('username, email, and password are required')
  }

  const existingUser = await userModel.findOne({
    $or: [
      { email: email.toLowerCase() },
      { username: username.trim() },
    ],
  })

  if (existingUser) {
    throw ApiError.badRequest('A user with that email or username already exists')
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await userModel.create({
    username,
    email,
    password: hashedPassword,
  })

  const createdUser = await userModel.findById(user._id).select("-password")

  const token = await generateToken(user)

  res.cookie('token', token)
  return ApiResponse.success(res, createdUser, "User registered successfully")
})


/**
 * @name loginController
 * @description logs in a user, expects username/email and password in the request body
 * @access Public
 */

const loginController = asyncWrapper(async (req, res) => {
  const { username, password, email } = req.body

  if ((!username && !email) || !password) {
    throw ApiError.badRequest("username/email and password are required")
  }

  let queryCondition = []
  if (username) {
    queryCondition.push({ username: username.trim() })
  }
  if (email) {
    queryCondition.push({ email: email.toLowerCase() })
  }
  const user = await userModel.findOne({ $or: queryCondition }).select("+password")

  if (!user) {
    throw ApiError.badRequest("user not found")
  }

  const isPasswordValid = await bcrypt.compare(password, user.password)

  if (!isPasswordValid) {
    throw ApiError.badRequest("invalid password")
  }

  const token = await generateToken(user)

  const userResponse = user.toObject()
  delete userResponse.password

  res.cookie('token', token, cookieOptions)
  return ApiResponse.success(res, userResponse, "User logged in successfully")
})

/**
 * @name getCurrentUser
 * @description gets the currently logged in user
 * @access Private
 */
const getCurrentUser = asyncWrapper(async (req, res) => {
  const user = await userModel.findById(req.user.id).select("-password")
  return user
})

/**
 * @name logoutController
 * @description logs out the currently logged in user by clearing the token cookie
 * @access Private
 */

const logoutController = asyncWrapper(async (req, res) => {
  const token = req.cookies.token
  await blacklistToken.create({
    token
  })
  res.clearCookie('token', cookieOptions)
  return ApiResponse.success(res, null, `User logged out successfully`)
})

/**
 * @name getProfileController
 * @description gets the currently logged in user
 * @access Private
 */
const getProfileController = asyncWrapper(async (req, res) => {
  const user = await getCurrentUser(req)
  return ApiResponse.success(res, user, "User profile fetched successfully")
})

/**
 * @name updatePasswordController
 * @description updates the currently logged in user's password
 * @access Private
 */

const updatePasswordController = asyncWrapper(async (req, res) => {
  const { oldPassword, newPassword } = req.body
  const user = await getCurrentUser(req, res)
  const isOldPasswordValid = await bcrypt.compare(oldPassword, user.password)
  if (!isOldPasswordValid) {
    throw ApiError.badRequest("invalid old password")
  }
  const hashedPassword = await bcrypt.hash(newPassword, 10);
  user.password = hashedPassword
  await user.save()
  return ApiResponse.success(res, null, "Password updated successfully")
})


module.exports = {
  registerController,
  loginController,
  logoutController,
  getProfileController,
  updatePasswordController,
}
