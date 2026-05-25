const ApiResponse = {
  success(res, data = null, message = 'OK', status = 200) {
    return res.status(status).json({
      success: true,
      message,
      data,
    });
  },

  error(res, message = 'Internal Server Error', status = 500, errors = null) {
    return res.status(status).json({
      success: false,
      message,
      errors,
    });
  },

  validationError(res, errors = [], message = 'Validation Error', status = 422) {
    return res.status(status).json({
      success: false,
      message,
      errors,
    });
  },

  notFound(res, message = 'Resource not found') {
    return res.status(404).json({
      success: false,
      message,
    });
  },

  unauthorized(res, message = 'Unauthorized') {
    return res.status(401).json({
      success: false,
      message,
    });
  },
};

module.exports = ApiResponse;
