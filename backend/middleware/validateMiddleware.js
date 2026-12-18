const mongoose = require('mongoose');
const AppError = require('../utils/AppError');

const validateObjectId = (paramName = 'id') => (req, res, next) => {
  const value = req.params[paramName];
  if (!value || !mongoose.Types.ObjectId.isValid(value)) {
    return next(new AppError(`Invalid ${paramName} parameter`, 400));
  }
  next();
};

module.exports = { validateObjectId };
