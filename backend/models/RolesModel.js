import db from "../configs/Database.js";
import { DataTypes } from "sequelize";

const Role = db.define("Role", {
  role_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
    name: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    },
    description: {
    type: DataTypes.STRING,
    allowNull: true,
    },
}, {
  timestamps: true,
});

export default Role;