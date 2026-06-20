import User from "../models/User.js";
import bcrypt from "bcryptjs";

// @desc    Get current user's profile
// @route   GET /api/profile
// @access  Private
export const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      res.status(404);
      throw new Error("User not found");
    }

    res.status(200).json({
      success: true,
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        currency: user.currency,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update profile (name, email, currency, optional password change)
// @route   PUT /api/profile
// @access  Private
export const updateProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select("+password");

    if (!user) {
      res.status(404);
      throw new Error("User not found");
    }

    const { name, email, currency, currentPassword, newPassword } = req.body;

    if (name) user.name = name;
    if (email) user.email = email.toLowerCase();
    if (currency) user.currency = currency;

    // Password change requires verifying the current password
    if (newPassword) {
      if (!currentPassword) {
        res.status(400);
        throw new Error("Current password is required to set a new password");
      }

      const isMatch = await bcrypt.compare(currentPassword, user.password);
      if (!isMatch) {
        res.status(401);
        throw new Error("Current password is incorrect");
      }

      if (newPassword.length < 6) {
        res.status(400);
        throw new Error("New password must be at least 6 characters");
      }

      user.password = newPassword; // will be hashed by pre-save hook
    }

    const updatedUser = await user.save();

    res.status(200).json({
      success: true,
      data: {
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        currency: updatedUser.currency,
      },
    });
  } catch (error) {
    next(error);
  }
};
