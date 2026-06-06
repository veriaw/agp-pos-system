import Expenses from "../models/ExpensesModel.js";
import { Op } from "sequelize";

const ExpensesController = {
    customRangeMatarialExpenses: async (req, res) => {
        try {
            const { startDate, endDate } = req.body;

            const start = new Date(startDate);
            start.setHours(0, 0, 0, 0);

            const end = new Date(endDate);
            end.setHours(23, 59, 59, 999);

            const expenses = await Expenses.findAll({
                where: {
                    createdAt: {
                        [Op.between]: [start, end],
                    },
                },
                include: ["Material"],
            });

            // 1. group by material
            const grouped = {};

            let total = 0;

            expenses.forEach((exp) => {
                const materialName = exp.Material?.name || "Unknown";

                // FIX HERE
                const amount = Number(exp.totalPrice || 0);

                total += amount;

                if (!grouped[materialName]) {
                    grouped[materialName] = {
                        name: materialName,
                        amount: 0,
                    };
                }

                grouped[materialName].amount += amount;
            });

            // 2. convert ke format frontend
            const result = Object.values(grouped).map((item) => {
                const percentage = total ? Math.round((item.amount / total) * 100) : 0;

                return {
                    name: item.name,
                    amount: `Rp ${item.amount.toLocaleString("id-ID")}`,
                    percentageLabel: `${percentage}% of expenses`,
                    progressWidth: `${percentage}%`,
                    progressValue: percentage,
                };
            });

            // optional: sort terbesar ke kecil
            result.sort((a, b) => b.progressValue - a.progressValue);

            console.log("Fetched material expenses:", result);
            res.status(200).json(result);
        } catch (error) {
            console.error("Error fetching material expenses:", error);
            res.status(500).json({
                error: "Failed to fetch material expenses for custom date range",
            });
        }
    },

    customRangeDateExpensesCost: async (req, res) => {
        try {
            const { startDate, endDate } = req.body;
            const start = new Date(startDate);
            start.setHours(0, 0, 0, 0);
            const end = new Date(endDate);
            end.setHours(23, 59, 59, 999);
            const expenses = await Expenses.findOne({
                attributes: [
                    [Expenses.sequelize.fn("SUM", Expenses.sequelize.col("totalPrice")), "totalCost"]
                ],
                where: {
                    createdAt: {
                        [Op.between]: [start, end],
                    },
                },
            });
            res.status(200).json(expenses);
        } catch (error) {
            console.error("Error fetching expenses for custom date range:", error);
            res.status(500).json({ error: "Failed to fetch expenses for custom date range" });
        }
    },
    getAllExpenses: async (req, res) => {
        try {
            const expenses = await Expenses.findAll();
            res.status(200).json(expenses);
        } catch (error) {
            console.error("Error fetching expenses:", error);
            res.status(500).json({ error: "Failed to fetch expenses" });
        }
    },
    createExpense: async (req, res) => {
        try {
            const { material_id, quantity, total_cost } = req.body;
            const newExpense = await Expenses.create({ material_id, quantity, total_cost });
            res.status(201).json({ message: "Expense created successfully", Expense: newExpense });
        } catch (error) {
            console.error("Error creating expense:", error);
            res.status(500).json({ error: "Failed to create expense" });
        }
    },
    editExpense: async (req, res) => {
        try {
            const { id } = req.params;
            const { material_id, quantity, total_cost } = req.body;
            const expense = await Expenses.findByPk(id);
            if (!expense) {
                return res.status(404).json({ error: "Expense not found" });
            }
            await expense.update({ material_id, quantity, total_cost });
            res.status(200).json({ message: "Expense updated successfully", Expense: expense });
        } catch (error) {
            console.error("Error updating expense:", error);
            res.status(500).json({ error: "Failed to update expense" });
        }
    },
    deleteExpense: async (req, res) => {
        try {
            const { id } = req.params;
            const expense = await Expenses.findByPk(id);
            if (!expense) {
                return res.status(404).json({ error: "Expense not found" });
            }
            await expense.destroy();
            res.status(200).json({ message: "Expense deleted successfully" });
        } catch (error) {
            console.error("Error deleting expense:", error);
            res.status(500).json({ error: "Failed to delete expense" });
        }
    }
}

export default ExpensesController;