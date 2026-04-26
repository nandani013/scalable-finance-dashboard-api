const User = require('../models/user.model');

// Service function to get a user by ID
const getUserById = async (id) => {
  return await User.findById(id).select('-password');
};

// Service function to create a new user
const createUser = async (userData) => {
  const user = new User(userData);
  return await user.save();
};

// Service function to get a user by email
const getUserByEmail = async (email) => {
  return await User.findOne({ email });
};

module.exports = {
  getUserById,
  getUserByEmail,
  createUser,
};
