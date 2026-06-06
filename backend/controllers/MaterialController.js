import Material from "../models/MaterialModel.js";
import Expense from "../models/ExpensesModel.js";
import Sequelize from "sequelize";
import { Op } from "sequelize";

const MaterialController = {
    totalLowStockMaterials: async (req, res) => {
        try {
            const lowStockMaterials = await Material.count({
                where: Sequelize.where(
                    Sequelize.col("currentStock"),
                    Op.lte,
                    Sequelize.literal('"maxStock" * 0.3')
                ),
            });

            res.status(200).json({ lowStockMaterials });
        } catch (error) {
            console.error("Error fetching low stock materials:", error);
            res.status(500).json({ error: "Failed to fetch low stock materials" });
        }
    },
    getAllMaterials: async (req, res) => {
        try {
            const materials = await Material.findAll();
            res.status(200).json(materials);
        } catch (error) {
            console.error("Error fetching materials:", error);
            res.status(500).json({ error: "Failed to fetch materials" });
        }
    },
    createMaterial: async (req, res) => {
        try {
            const { name, category, currentStock, maxStock, unit, price_per_unit, contact_number } = req.body;
            const material = await Material.create({ name, category, currentStock, maxStock, unit, price_per_unit, contact_number });
            res.status(201).json({
                message: "Material created successfully",
            });
        } catch (error) {
            console.error("Error creating material:", error);
            res.status(500).json({ error: "Failed to create material" });
        }
    },
    editMaterial: async (req, res) => {
        try {
            const { material_id, name, category, currentStock, maxStock, unit, price_per_unit, contact_number } = req.body;
            const material = await Material.findByPk(material_id);
            if (!material) {
                return res.status(404).json({ error: "Material not found" });
            }
            await material.update({ name, category, currentStock, maxStock, unit, price_per_unit, contact_number });
            res.status(200).json(material);
        } catch (error) {
            console.error("Error updating material:", error);
            res.status(500).json({ error: "Failed to update material" });
        }
    },
    handleRestock: async (req, res) => {
        try {
            const { material_id, restockAmount } = req.body;
            const material = await Material.findByPk(material_id);
            if (!material) {
                return res.status(404).json({ error: "Material not found" });
            }
            const newStock = material.currentStock + restockAmount;
            await material.update({ currentStock: newStock });

            const expenses = await Expense.create({
                material_id,
                amount: restockAmount,
                totalPrice: restockAmount * material.price_per_unit,
            });

            res.status(200).json({ message: "Material restocked successfully", Material: material });
        } catch (error) {
            console.error("Error restocking material:", error);
            res.status(500).json({ error: "Failed to restock material" });
        }
    },
    deleteMaterial: async (req, res) => {
        try {
            const { material_id } = req.body;
            const material = await Material.findByPk(material_id);
            if (!material) {
                return res.status(404).json({ error: "Material not found" });
            }
            await material.destroy();
            res.status(200).json({ message: "Material deleted successfully" });
        } catch (error) {
            console.error("Error deleting material:", error);
            res.status(500).json({ error: "Failed to delete material" });
        }
    }
}

export default MaterialController;