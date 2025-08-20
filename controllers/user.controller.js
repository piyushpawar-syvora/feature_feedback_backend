const jwt = require('jsonwebtoken');
const db = require("../models");
const { User } = db;

//SIGNUP 
exports.signup = async (req, res) => {
  const { publicAddress, username } = req.body;
  
  try {
    if (!publicAddress || !username) {
      return res.status(400).json({
        success: false,
        error: { code: "MISSING_FIELDS", message: "Public address and username are required" }
      });
    }

    // Check if user already exists with this public address
    let user = await User.findOne({ where: { publicAddress } });
    if (user) {
      return res.status(400).json({
        success: false,
        error: { code: "USER_EXISTS", message: "User already registered with this address" }
      });
    }

    // Check if username is already taken
    const existingUsername = await User.findOne({ where: { username } });
    if (existingUsername) {
      return res.status(400).json({
        success: false,
        error: { code: "USERNAME_TAKEN", message: "Username already taken" }
      });
    }

    // Create new user
    const nonce = Math.floor(Math.random() * 1000000).toString();
    user = await User.create({
      publicAddress,
      username,
      role: "user",
      nonce
    });

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id, publicAddress: user.publicAddress, role: user.role },
      process.env.JWT_SECRET || 'fallback-secret',
      { expiresIn: '24h' }
    );

    res.status(201).json({
      success: true,
      data: {
        user: {
          id: user.id,
          publicAddress: user.publicAddress,
          username: user.username,
          role: user.role
        },
        token
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      error: { code: "INTERNAL_ERROR", message: "Signup failed" }
    });
  }
};

//LOGIN
exports.login = async (req, res) => {
  const { publicAddress } = req.body;

  try {
    // Validate required field
    if (!publicAddress) {
      return res.status(400).json({
        success: false,
        error: { code: "MISSING_FIELD", message: "Public address is required" }
      });
    }

    // Find user by public address
    const user = await User.findOne({ where: { publicAddress } });
    if (!user) {
      return res.status(404).json({
        success: false,
        error: { code: "USER_NOT_FOUND", message: "User not registered with this address" }
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id, publicAddress: user.publicAddress, role: user.role },
      process.env.JWT_SECRET || 'fallback-secret',
      { expiresIn: '24h' }
    );

    // Update nonce for security (optional)
    user.nonce = Math.floor(Math.random() * 1000000).toString();
    await user.save();

    res.status(200).json({
      success: true,
      data: { 
        user: {
          id: user.id,
          publicAddress: user.publicAddress,
          username: user.username,
          role: user.role
        },
        token
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      error: { code: "INTERNAL_ERROR", message: "Login failed" }
    });
  }
};

//ADMIN-ONLY: add user
exports.addUser = async (req, res) => {
  const { publicAddress, username, role } = req.body;
  
  try {
    // Validate required fields
    if (!publicAddress || !username) {
      return res.status(400).json({
        success: false,
        error: { code: "MISSING_FIELDS", message: "Public address and username are required" }
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ where: { publicAddress } });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        error: { code: "USER_EXISTS", message: "User already exists with this address" }
      });
    }

    // Check if username is taken
    const existingUsername = await User.findOne({ where: { username } });
    if (existingUsername) {
      return res.status(400).json({
        success: false,
        error: { code: "USERNAME_TAKEN", message: "Username already taken" }
      });
    }

    const user = await User.create({
      publicAddress,
      username,
      role: role || "user",
      nonce: Math.floor(Math.random() * 1000000).toString()
    });

    res.status(201).json({
      success: true,
      data: {
        id: user.id,
        publicAddress: user.publicAddress,
        username: user.username,
        role: user.role
      }
    });
  } catch (err) {
    console.error(err);
    res.status(400).json({
      success: false,
      error: { code: "VALIDATION_ERROR", message: "Invalid data provided" }
    });
  }
};

// ADMIN: get all users
exports.getUsers = async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: ['id', 'publicAddress', 'username', 'role', 'createdAt', 'updatedAt']
    });
    
    res.status(200).json({
      success: true,
      data: { users }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      error: { code: "INTERNAL_ERROR", message: "Failed to fetch users" }
    });
  }
};

// ADMIN: delete user
exports.deleteUser = async (req, res) => {
  const { id } = req.params;

  try {
    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: { code: "NOT_FOUND", message: "User not found" }
      });
    }

    await user.destroy();
    res.status(200).json({
      success: true,
      message: "User deleted successfully"
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      error: { code: "INTERNAL_ERROR", message: "Failed to delete user" }
    });
  }
};

// Get user profile by public address
exports.getUserProfile = async (req, res) => {
  const { publicAddress } = req.params;

  try {
    const user = await User.findOne({ 
      where: { publicAddress },
      attributes: ['id', 'publicAddress', 'username', 'role', 'createdAt']
    });
    
    if (!user) {
      return res.status(404).json({
        success: false,
        error: { code: "USER_NOT_FOUND", message: "User not found" }
      });
    }

    res.status(200).json({
      success: true,
      data: { user }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      error: { code: "INTERNAL_ERROR", message: "Failed to fetch user profile" }
    });
  }
};