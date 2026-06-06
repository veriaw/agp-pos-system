import { Sequelize } from "sequelize";
import db from "../configs/Database.js";

const OrderItems = db.define("OrderItems", {
    order_item_id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    order_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
    },
    product_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
    },
    quantity: {
        type: Sequelize.INTEGER,
        allowNull: false,
    },
}, {
    timestamps: true,
});
export default OrderItems;