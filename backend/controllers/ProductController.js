import Product from "../models/ProductModel.js";

const ProductController = {
  getAllProducts: async (req, res) => {
    try {
        const products = await Product.findAll();
        res.status(200).json(products);
    } catch (error) {
        console.error("Error fetching products:", error);
        res.status(500).json({ error: "Failed to fetch products" });
    }
    },
    createProduct: async (req, res) => {
        try {   
            const { name, description, category, price } = req.body;
            const newProduct = await Product.create({ name, description, category, price });
            res.status(201).json({ message: "Product created successfully", Product: newProduct });
        } catch (error) {
            console.error("Error creating product:", error);
            res.status(500).json({ error: "Failed to create product" });
        }
    },
    editProduct: async (req, res) => {
        try {
            const { id, name, description, category, price } = req.body;
            const product = await Product.findByPk(id);
            if (!product) {
                return res.status(404).json({ error: "Product not found" });
            }
            await product.update({ name, description, category, price });
            res.status(200).json({ message: "Product updated successfully", Product: product });
        } catch (error) {
            console.error("Error updating product:", error);
            res.status(500).json({ error: "Failed to update product" });
        }
    },
    deleteProduct: async (req, res) => {
        try {
            const { id } = req.body;
            const product = await Product.findByPk(id);
            if (!product) {
                return res.status(404).json({ error: "Product not found" });
            }
            await product.destroy();
            res.status(200).json({ message: "Product deleted successfully" });
        } catch (error) {
            console.error("Error deleting product:", error);
            res.status(500).json({ error: "Failed to delete product" });
        }
    }
};

export default ProductController;