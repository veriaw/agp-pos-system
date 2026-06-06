import { Sequelize } from "sequelize";
import db from "../configs/Database.js";

const Order = db.define("Order", {
  order_id: {
    type: Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    },
    customer_name: {
    type: Sequelize.STRING,
    allowNull: false,
    },
    status: {
    type: Sequelize.ENUM("Pending", "Processing", "Completed", "Cancelled"),
    allowNull: false,
    },
}, {
  timestamps: true,
});

export default Order;