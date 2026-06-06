import Sequelize from "sequelize";
import db from "../configs/Database.js";

const Material = db.define("Material", {
  material_id: {
    type: Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  name: {
    type: Sequelize.STRING,
    allowNull: false,
  },
  category: {
    type: Sequelize.ENUM("Poultry", "Spices", "Staples", "Vegetables", "Oils"),
    allowNull: false,
  },
  currentStock: {
    type: Sequelize.INTEGER,
    allowNull: false,
    defaultValue: 0,
  },
  maxStock: {
    type: Sequelize.INTEGER,
    allowNull: false,
    defaultValue: 0,
  },
  unit: {
    type: Sequelize.STRING,
    allowNull: false,
  },
  price_per_unit: {
    type: Sequelize.DECIMAL(10, 2),
    allowNull: true,
  },
  contact_number: {
    type: Sequelize.STRING,
    allowNull: true,
  },
}, {
  timestamps: true,
});

export default Material;