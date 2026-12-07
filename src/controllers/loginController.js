const { loginUser } = require("../features/taskFlows/services/authService");

const login = async (req, res, next) => {
  try {
    const result = await loginUser(req.body.email, req.body.password);
    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = { login };