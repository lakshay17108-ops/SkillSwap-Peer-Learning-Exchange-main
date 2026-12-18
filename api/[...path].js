const app = require('../backend/server');
const connectDB = require('../backend/config/db');

module.exports = async (req, res) => {
  try {
    await connectDB();
    return app(req, res);
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    return res.status(503).json({
      success: false,
      message: 'Database is unavailable',
    });
  }
};
