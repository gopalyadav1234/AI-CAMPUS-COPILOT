
import Settings from "../models/Settings.js";
import User from "../models/User.js";

// User ki settings fetch karna
export const getSettings = async (req, res) => {
  try {
    // Login user ki ID se user find karna
    const user = await User.findById(req.user.userId);

    // Agar user nahi milta toh error return karna
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    // Database mein user ki settings find karna
    let settings = await Settings.findOne({
      user: req.user.userId
    });

    // Agar settings nahi hain toh default settings create karna
    if (!settings) {
      settings = await Settings.create({
        user: user._id,
        name: user.name,
        email: user.email
      });
    }

    // User ki profile aur notifications frontend ko bhejna
    res.status(200).json({
      success: true,
      profile: {
        name: user.name,
        email: user.email,
        role: user.role
      },
      notifications: settings.notifications
    });

  } catch (error) {
    // Server error handle karna
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// User ki settings update karna
export const updateSettings = async (req, res) => {
  try {
    // Frontend se aane wali values receive karna
    const { name, email, notifications } = req.body;

    // Login user ko database se find karna
    const user = await User.findById(req.user.userId);

    // User exist karta hai ya nahi check karna
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    // Agar name diya gaya hai toh update karna
    if (name !== undefined) {
      // Empty name allow nahi karna
      if (!name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Name cannot be empty"
        });
      }

      user.name = name.trim();
    }

    // Agar email diya gaya hai toh update karna
    if (email !== undefined) {
      // Email ke extra spaces remove karke lowercase karna
      const newEmail = email.trim().toLowerCase();

      // Empty email allow nahi karna
      if (!newEmail) {
        return res.status(400).json({
          success: false,
          message: "Email cannot be empty"
        });
      }

      // Check karna ki email kisi doosre user ke paas toh nahi hai
      const existingUser = await User.findOne({
        email: newEmail,
        _id: { $ne: user._id }
      });

      // Agar email already registered hai toh error bhejna
      if (existingUser) {
        return res.status(409).json({
          success: false,
          message: "This email is already registered"
        });
      }

      // User ka login email update karna
      user.email = newEmail;
    }

    // Updated name aur email User collection mein save karna
    await user.save();

    // User ki settings database mein find karna
    let settings = await Settings.findOne({
      user: user._id
    });

    // Agar settings nahi hain toh naya document banana
    if (!settings) {
      settings = new Settings({
        user: user._id
      });
    }

    // Agar notifications frontend se aayi hain toh update karna
    if (notifications) {
      settings.notifications = {
        ...settings.notifications.toObject(),
        ...notifications
      };
    }

    // Settings mein latest name aur email save karna
    settings.name = user.name;
    settings.email = user.email;

    // Updated settings database mein save karna
    await settings.save();

    // Updated profile frontend ko return karna
    res.status(200).json({
      success: true,
      message: "Settings updated successfully",
      profile: {
        name: user.name,
        email: user.email,
        role: user.role
      },
      notifications: settings.notifications
    });

  } catch (error) {
    // Error handle karna
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
