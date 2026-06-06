import { createRemoteJWKSet, jwtVerify } from "jose";
import User from "../models/UserModel.js";
import Role from "../models/RolesModel.js";
import dotenv from "dotenv";
dotenv.config();

const JWKS = createRemoteJWKSet(new URL(process.env.JWT_SECRET_URL));

const authenticateToken = async (req, res, next) => {
  // Baca dari cookie ATAU Authorization header
  const token = req.cookies?.accessToken
    || req.headers.authorization?.split(" ")[1];

  if (!token) {
    return res.status(401).json({ error: "Access token required" });
  }

  try {
    const { payload } = await jwtVerify(token, JWKS);
    const user = await User.findOne({
      where: { email: payload.email },
      include: [{ model: Role }]
    });
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    req.user = {
      id: user.dataValues.user_id,
      name: user.dataValues.name,
      email: user.dataValues.email,
      role: user.Role.dataValues.name,
    };
    next();
  } catch (error) {
    return res.status(403).json({ error: error.message || "Invalid access token" });
  }
};

export default authenticateToken;