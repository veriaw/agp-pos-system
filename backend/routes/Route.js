import express from "express";
import ProductController from "../controllers/ProductController.js";
import UserController from "../controllers/UserController.js";
import authenticateToken from "../middleware/verifyToken.js";
import AdminController from "../controllers/AdminController.js";
import authorizeRoles from "../middleware/authRole.js";
import OrderController from "../controllers/OrderController.js";
import MaterialController from "../controllers/MaterialController.js";
import ExpensesController from "../controllers/ExpensesController.js";
const router = express.Router();

//admin routes
router.get("/roles", authenticateToken, authorizeRoles("Admin"), AdminController.getAllRoles);
router.post("/roles", authenticateToken, authorizeRoles("Admin"), AdminController.createRole);
router.put("/roles/:id", authenticateToken, authorizeRoles("Admin"), AdminController.editRole);
router.delete("/roles/:id", authenticateToken, authorizeRoles("Admin"), AdminController.deleteRole);

//User routes
router.post("/usersLogin", UserController.signInUser);
router.post("/usersRegister", UserController.signUpUser);
router.post("/usersLogout", UserController.signOutUser);

//Product routes
router.get("/products", authenticateToken, authorizeRoles("Admin"), ProductController.getAllProducts);
router.post("/products", authenticateToken, authorizeRoles("Admin"), ProductController.createProduct);
router.put("/products", authenticateToken, authorizeRoles("Admin"), ProductController.editProduct);
router.delete("/products", authenticateToken, authorizeRoles("Admin"), ProductController.deleteProduct);

//Order routes
router.get("/orders", authenticateToken, authorizeRoles("Admin"), OrderController.getAllOrders);
router.post("/orders", authenticateToken, authorizeRoles("Admin"), OrderController.createOrder);
router.post("/orders/items", authenticateToken, authorizeRoles("Admin"), OrderController.updateOrderItems);
router.post("/orders/finish", authenticateToken, authorizeRoles("Admin"), OrderController.finishOrder);
router.delete("/orders", authenticateToken, authorizeRoles("Admin"), OrderController.deleteOrder);
router.post("/orders/today/count", authenticateToken, authorizeRoles("Admin"), OrderController.totalTodayOrders);
router.post("/orders/today/gross-profit", authenticateToken, authorizeRoles("Admin"), OrderController.totalGrossProfitToday);
router.post("/orders/custom/gross-profit", authenticateToken, authorizeRoles("Admin"), OrderController.customeRangeDateGrossProfit);
router.post("/orders/today/net-profit", authenticateToken, authorizeRoles("Admin"), OrderController.totalNetProfitToday);
router.post("/orders/custom/net-profit", authenticateToken, authorizeRoles("Admin"), OrderController.customRangeDateNetProfit);
router.get("/recentOrders", authenticateToken, authorizeRoles("Admin"), OrderController.recentOrders);
router.post("/recentOrders", authenticateToken, authorizeRoles("Admin"), OrderController.customRangeDateRecentOrders);
router.get("/orders/weekly-sales", authenticateToken, authorizeRoles("Admin"), OrderController.weeklySales);
router.get("/orders/most-ordered", authenticateToken, authorizeRoles("Admin"), OrderController.mostOrderedProducts);

//Material routes
router.get("/materials", MaterialController.getAllMaterials);
router.post("/materials", authenticateToken, authorizeRoles("Admin"), MaterialController.createMaterial);
router.post("/materials/restock", authenticateToken, authorizeRoles("Admin"), MaterialController.handleRestock);
router.put("/materials", authenticateToken, authorizeRoles("Admin"), MaterialController.editMaterial);
router.delete("/materials", authenticateToken, authorizeRoles("Admin"), MaterialController.deleteMaterial);
router.get("/inventory/low-stock", authenticateToken, authorizeRoles("Admin"), MaterialController.totalLowStockMaterials);

//Expense routes
router.get("/expenses", ExpensesController.getAllExpenses);
router.post("/expenses", authenticateToken, authorizeRoles("Admin"), ExpensesController.createExpense);
router.put("/expenses/:id", authenticateToken, authorizeRoles("Admin"), ExpensesController.editExpense);
router.delete("/expenses/:id", authenticateToken, authorizeRoles("Admin"), ExpensesController.deleteExpense);
router.post("/expenses/custom", authenticateToken, authorizeRoles("Admin"), ExpensesController.customRangeDateExpensesCost);
router.post("/expenses/material", authenticateToken, authorizeRoles("Admin"), ExpensesController.customRangeMatarialExpenses);


router.all("\\*", (req, res) => {
  res.status(404).json({ error: "Route not found" });
});
export default router;
