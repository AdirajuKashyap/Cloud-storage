const apiResponse = (res, statusCode, message, data = null) => {
    return res.status(statusCode).json({
        status: statusCode < 400 ? 'success' : 'error',
        message,
        data
    });
};

module.exports = apiResponse;