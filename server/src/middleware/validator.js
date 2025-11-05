const { body, param, query, validationResult } = require('express-validator');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }
  next();
};

const authValidation = {
  register: [
    body('username')
      .trim()
      .isLength({ min: 3, max: 50 })
      .withMessage('Username must be between 3 and 50 characters')
      .matches(/^[a-zA-Z0-9_]+$/)
      .withMessage('Username can only contain letters, numbers, and underscores'),
    body('password')
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters'),
    body('role')
      .isIn(['mine_planner', 'shipping_planner'])
      .withMessage('Role must be either mine_planner or shipping_planner'),
    body('full_name')
      .optional()
      .trim()
      .isLength({ max: 100 })
      .withMessage('Full name must be less than 100 characters'),
    validate
  ],
  login: [
    body('username')
      .trim()
      .notEmpty()
      .withMessage('Username is required'),
    body('password')
      .notEmpty()
      .withMessage('Password is required'),
    validate
  ]
};

const chatValidation = {
  createConversation: [
    body('title')
      .optional()
      .trim()
      .isLength({ max: 255 })
      .withMessage('Title must be less than 255 characters'),
    validate
  ],
  sendMessage: [
    body('conversationId')
      .isInt()
      .withMessage('Valid conversation ID is required'),
    body('content')
      .trim()
      .notEmpty()
      .withMessage('Message content is required')
      .isLength({ max: 5000 })
      .withMessage('Message must be less than 5000 characters'),
    validate
  ],
  getMessages: [
    param('conversationId')
      .isInt()
      .withMessage('Valid conversation ID is required'),
    validate
  ]
};

const analyticsValidation = {
  getMessageAnalytics: [
    query('startDate')
      .optional()
      .isISO8601()
      .withMessage('Start date must be a valid date'),
    query('endDate')
      .optional()
      .isISO8601()
      .withMessage('End date must be a valid date'),
    validate
  ],
  getProductionTrends: [
    query('location')
      .optional()
      .trim()
      .isLength({ max: 100 })
      .withMessage('Location must be less than 100 characters'),
    validate
  ]
};

module.exports = {
  validate,
  authValidation,
  chatValidation,
  analyticsValidation
};
