import db from "../configs/Database.js";
import { DataTypes } from "sequelize";

const User = db.define("User", {
  user_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  role_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    },
    email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    validate: {
      isEmail: true,
    },
    },
    phone: {
    type: DataTypes.STRING,
    allowNull: true,
    },
    address: {
    type: DataTypes.STRING,
    allowNull: true,
    },
}, {
  timestamps: true,
});

export default User;