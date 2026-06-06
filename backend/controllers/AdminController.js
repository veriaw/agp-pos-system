import Role from "../models/RolesModel.js";
import supaBase from "../configs/Auth.js";

const AdminController = {
    getAllRoles: async (req, res) => {
        try {
            const roles = await Role.findAll();
            res.status(200).json(roles);
        } catch (error) {
            console.error("Error fetching roles:", error);
            res.status(500).json({ error: "Failed to fetch roles" });
        }
    },

    createRole: async (req, res) => {
        try {
            const { name, description } = req.body;
            const newRole = await Role.create({ name, description });
            res.status(201).json(newRole);
        } catch (error) {
            console.error("Error creating role:", error);
            res.status(500).json({ error: "Failed to create role" });
        }
    },

    editRole: async (req, res) => {
        try {
            const { id } = req.params;
            const { name, description } = req.body;
            const role = await Role.findByPk(id);
            if (!role) {
                return res.status(404).json({ error: "Role not found" });
            }
            role.name = name || role.name;
            role.description = description || role.description;
            await role.save();
            res.status(200).json(role);
        } catch (error) {
            console.error("Error editing role:", error);
            res.status(500).json({ error: "Failed to edit role" });
        }
    },

    deleteRole: async (req, res) => {
        try {
            const { id } = req.params;
            const role = await Role.findByPk(id);
            if (!role) {
                return res.status(404).json({ error: "Role not found" });
            }
            await role.destroy();
            res.status(200).json({ message: "Role deleted successfully" });
        } catch (error) {
            console.error("Error deleting role:", error);
            res.status(500).json({ error: "Failed to delete role" });
        }
    }
};

export default AdminController;