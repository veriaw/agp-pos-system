import Sequelize from "sequelize";
import db from "../configs/Database.js";

const Expenses = db.define("Expenses", {
    expense_id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    amount: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
    },
    totalPrice: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
    },
    material_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
    },
},
{timestamps: true}
);

export default Expenses;