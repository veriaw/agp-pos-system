import db from '../configs/Database.js';
import { DataTypes } from 'sequelize';

const Product = db.define('Product', {
    product_id: {
        type: db.Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    name: {
        type: db.Sequelize.STRING,
        allowNull: false
    },
    description: {
        type: db.Sequelize.TEXT
    },
    category: {
        type: db.Sequelize.ENUM('Paket Geprek', 'Minuman', 'Side Dish', 'Extra Sambal'),
    },
    price: {
        type: db.Sequelize.DECIMAL(10, 2),
    },
},{
    timestamps: false
});

export default Product;