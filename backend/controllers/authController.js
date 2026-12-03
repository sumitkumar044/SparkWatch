import User from "../models/User.js";
import Building from "../models/Building.js";
import { generateToken, sendResponse } from "../utils/apiResponse.js";

// @desc    Register a new user (Resident self-registration only)
// @route   POST /api/auth/register
// @access  Public
export const register = async (req, res, next) => {
  try {
    const { name, email, password, role, department, phone } = req.body;

    if (!name || !email || !password) {
      return sendResponse(res, 400, false, "Please provide name, email, and password");
    }

    // Block self-registration for Admin and Facility Manager roles
    if (role && role !== "Resident") {
      return sendResponse(
        res,
        403,
        false,
        "Only Residents can self-register. Admin and Facility Manager accounts must be created by an Admin."
      );
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return sendResponse(res, 400, false, "A user already exists with this email");
    }

    const user = await User.create({
      name,
      email,
      password,
      role: "Resident", // Always force Resident for public registration
      department: department || "General",
      phone,
    });

    const token = generateToken(user._id, user.role);

    return sendResponse(res, 201, true, "User registered successfully", {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department,
      token,
    });
  } catch (error) {
    next(error);
  }
};

const normalizeBuildings = (assignedBuildings, assignedBuilding) => {
  let list = [];
  if (Array.isArray(assignedBuildings)) {
    list = assignedBuildings.filter(Boolean).map((id) => String(id._id || id));
  } else if (assignedBuilding) {
    list = [String(assignedBuilding._id || assignedBuilding)];
  }
  const unique = [...new Set(list)];
  return {
    assignedBuildings: unique,
    assignedBuilding: unique[0] || null,
  };
};

// @desc    Admin creates a user (Manager or any role)
// @route   POST /api/auth/admin/create-user
// @access  Private (Admin only)
export const adminCreateUser = async (req, res, next) => {
  try {
    const { name, email, password, role, department, phone, assignedBuilding, assignedBuildings } = req.body;

    if (!name || !email || !password) {
      return sendResponse(res, 400, false, "Please provide name, email, and password");
    }

    if (!role) {
      return sendResponse(res, 400, false, "Please specify a role for the user");
    }

    const validRoles = ["Admin", "Facility Manager", "Resident"];
    if (!validRoles.includes(role)) {
      return sendResponse(res, 400, false, `Invalid role. Must be one of: ${validRoles.join(", ")}`);
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return sendResponse(res, 400, false, "A user already exists with this email");
    }

    const normalized = normalizeBuildings(assignedBuildings, assignedBuilding);

    const user = await User.create({
      name,
      email,
      password,
      role,
      department: department || "General",
      phone,
      assignedBuilding: normalized.assignedBuilding,
      assignedBuildings: normalized.assignedBuildings,
    });

    return sendResponse(res, 201, true, `${role} account created successfully`, {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department,
      assignedBuilding: user.assignedBuilding,
      assignedBuildings: user.assignedBuildings,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Login user & get token
// @route   POST /api/auth/login
// @access  Public
export const login = async (req, res, next) => {
  try {
    const { email, password, loginRole, buildingId } = req.body;

    if (!email || !password) {
      return sendResponse(res, 400, false, "Please provide email and password");
    }

    const user = await User.findOne({ email }).select("+password");

    if (!user) {
      // Role-specific "not found" messages
      if (loginRole === "Facility Manager") {
        return sendResponse(res, 401, false, "Manager not found. Please contact Admin.");
      }
      if (loginRole === "Resident") {
        return sendResponse(res, 401, false, "Building not found. Please contact Admin.");
      }
      return sendResponse(res, 401, false, "Invalid email or password");
    }

    // If user specified a loginRole, verify it matches the actual role in DB
    if (loginRole && user.role !== loginRole) {
      if (loginRole === "Facility Manager") {
        return sendResponse(res, 401, false, "Manager not found. Please contact Admin.");
      }
      if (loginRole === "Resident") {
        return sendResponse(res, 401, false, "Building not found. Please contact Admin.");
      }
      return sendResponse(res, 401, false, "Invalid email or password");
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return sendResponse(res, 401, false, "Invalid email or password");
    }

    // Associate selected building for Resident login
    if (user.role === "Resident") {
      if (buildingId) {
        const selectedBuilding = await Building.findById(buildingId);
        if (!selectedBuilding) {
          return sendResponse(res, 400, false, "Selected building not found");
        }
        user.assignedBuilding = selectedBuilding._id;
        user.assignedBuildings = [selectedBuilding._id];
        await user.save();
      } else if (loginRole === "Resident" && !user.assignedBuilding) {
        return sendResponse(res, 400, false, "Please select a building before logging in as Resident");
      }
    }

    const populatedUser = await User.findById(user._id)
      .populate("assignedBuilding", "name code")
      .populate("assignedBuildings", "name code");

    const token = generateToken(user._id, user.role);

    return sendResponse(res, 200, true, "Login successful", {
      _id: populatedUser._id,
      name: populatedUser.name,
      email: populatedUser.email,
      role: populatedUser.role,
      department: populatedUser.department,
      assignedBuilding: populatedUser.assignedBuilding,
      assignedBuildings: populatedUser.assignedBuildings,
      token,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
export const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id)
      .populate("assignedBuilding", "name code")
      .populate("assignedBuildings", "name code");
    return sendResponse(res, 200, true, "User profile retrieved", user);
  } catch (error) {
    next(error);
  }
};
