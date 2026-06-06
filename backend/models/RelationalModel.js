import db from "../configs/Database.js";
import Product from "./ProductModel.js";
import Order from "./OrderModel.js";
import User from "./UserModel.js";
import Role from "./RolesModel.js";
import Material from "./MaterialModel.js";
import Expense from "./ExpensesModel.js";
import OrderItem from "./OrderItemsModel.js";

Order.hasMany(OrderItem, { foreignKey: "order_id" });
OrderItem.belongsTo(Order, { foreignKey: "order_id" });

Product.hasMany(OrderItem, { foreignKey: "product_id" });
OrderItem.belongsTo(Product, { foreignKey: "product_id" });

Role.hasMany(User, { foreignKey: "role_id" });
User.belongsTo(Role, { foreignKey: "role_id" });

Material.hasMany(Expense, { foreignKey: "material_id" });
Expense.belongsTo(Material, { foreignKey: "material_id" });

(async () => {
  try {
    await db.authenticate();
    console.log("Connection has been established successfully.");

    await db.sync({ alter: true });
    console.log("All models were synchronized successfully.");
  } catch (error) {
    console.error("Error synchronizing database:", error);
  }
})();

export { Product, Order };