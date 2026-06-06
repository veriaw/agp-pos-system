import Order from "../models/OrderModel.js";
import OrderItems from "../models/OrderItemsModel.js";
import Product from "../models/ProductModel.js";
import Sequelize from "sequelize";
import { Op } from "sequelize";
import Expense from "../models/ExpensesModel.js";

const OrderController = {
    totalTodayOrders: async (req, res) => {
        try {
            const today = new Date(req.body.date);
            today.setHours(0, 0, 0, 0);
            const tomorrow = new Date(today);
            tomorrow.setDate(tomorrow.getDate() + 1);
            const totalOrders = await Order.count({
                where: {
                    createdAt: {
                        [Op.gte]: today,
                        [Op.lt]: tomorrow,
                    },
                    status: "Completed",
                },
            });
            res.status(200).json({ totalOrders });
        } catch (error) {
            console.error("Error fetching today's orders:", error);
            res.status(500).json({ error: "Failed to fetch today's orders" });
        }
    },

    totalGrossProfitToday: async (req, res) => {
        try {
            const today = new Date(req.body.date);
            today.setHours(0, 0, 0, 0);
            const tomorrow = new Date(today);
            tomorrow.setDate(tomorrow.getDate() + 1);
            const grossProfit = await OrderItems.findOne({
                attributes: [
                    [
                        Sequelize.fn(
                            "SUM",
                            Sequelize.literal('"OrderItems"."quantity" * "Product"."price"')
                        ),
                        "grossProfit",
                    ],
                ],
                include: [
                    {
                        model: Order,
                        attributes: [],
                        where: {
                            createdAt: {
                                [Op.gte]: today,
                                [Op.lt]: tomorrow,
                            },
                            status: "Completed",
                        },
                    },
                    {
                        model: Product,
                        attributes: [],
                    },
                ],
                raw: true,
            });
            res.status(200).json({ grossProfit });
        } catch (error) {
            console.error("Error fetching today's gross profit:", error);
            res.status(500).json({ error: "Failed to fetch today's gross profit" });
        }
    },

    totalNetProfitToday: async (req, res) => {
        try {
            const today = new Date(req.body.date);
            today.setHours(0, 0, 0, 0);

            const tomorrow = new Date(today);
            tomorrow.setDate(tomorrow.getDate() + 1);

            const grossRow = await OrderItems.findOne({
                attributes: [
                    [
                        Sequelize.fn(
                            "SUM",
                            Sequelize.literal('"OrderItems"."quantity" * "Product"."price"')
                        ),
                        "grossProfit",
                    ],
                ],
                include: [
                    {
                        model: Order,
                        attributes: [],
                        where: {
                            createdAt: {
                                [Op.gte]: today,
                                [Op.lt]: tomorrow,
                            },
                            status: "Completed",
                        },
                    },
                    {
                        model: Product,
                        attributes: [],
                    },
                ],
                raw: true,
            });

            const grossProfit = Number(grossRow?.grossProfit ?? 0);

            const expenses = Number(
                (await Expense.sum("totalPrice", {
                    where: {
                        createdAt: {
                            [Op.gte]: today,
                            [Op.lt]: tomorrow,
                        },
                    },
                })) ?? 0
            );

            const netProfit = grossProfit - expenses;
            res.status(200).json({ netProfit });
        } catch (error) {
            console.error("Error fetching today's net profit:", error);
            res.status(500).json({ error: "Failed to fetch today's net profit" });
        }
    },

    weeklySales: async (req, res) => {
        try {
            const now = new Date();
            const endDate = new Date(now);
            endDate.setHours(23, 59, 59, 999);

            const startDate = new Date(now);
            startDate.setDate(startDate.getDate() - 6);
            startDate.setHours(0, 0, 0, 0);

            const formatDateKey = (d) => {
                const y = d.getFullYear();
                const m = String(d.getMonth() + 1).padStart(2, "0");
                const day = String(d.getDate()).padStart(2, "0");
                return y + "-" + m + "-" + day;
            };

            const isSameDay = (a, b) =>
                a.getFullYear() === b.getFullYear() &&
                a.getMonth() === b.getMonth() &&
                a.getDate() === b.getDate();

            const rows = await Order.findAll({
                attributes: [
                    [Sequelize.fn("DATE", Sequelize.col("Order.createdAt")), "date"],
                    [Sequelize.literal('SUM("OrderItems"."quantity" * "OrderItems->Product"."price")'), "totalSales"],
                ],
                include: [
                    {
                        model: OrderItems,
                        attributes: [],
                        required: true,
                        include: [
                            {
                                model: Product,
                                attributes: [],
                                required: true,
                            },
                        ],
                    },
                ],
                where: {
                    createdAt: {
                        [Op.gte]: startDate,
                        [Op.lte]: endDate,
                    },
                    status: "Completed",
                },
                group: [Sequelize.fn("DATE", Sequelize.col("Order.createdAt"))],
                order: [[Sequelize.fn("DATE", Sequelize.col("Order.createdAt")), "ASC"]],
                raw: true,
            });

            // normalisasi key date (ke 'YYYY-MM-DD') dan nilai totalSales
            const salesByDate = new Map(
                rows.map((r) => {
                    const dateKey = typeof r.date === "string" ? r.date : formatDateKey(new Date(r.date));
                    return [dateKey, Number(r.totalSales) || 0];
                })
            );

            const weeklySalesData = [];
            for (let i = 0; i < 7; i++) {
                const d = new Date(startDate);
                d.setDate(startDate.getDate() + i);

                const key = formatDateKey(d);
                const totalRupiah = salesByDate.get(key) || 0;

                weeklySalesData.push({
                    day: d.toLocaleDateString("en-US", { weekday: "short" }), // Mon, Tue, ...
                    // <-- SKALA: ratusan ribu (100_000)
                    sales: Number((totalRupiah / 100_000).toFixed(1)), // contoh: 840000 -> 8.4 (means 8.4 * 100k = 840k)
                    isToday: isSameDay(d, now),
                });
            }

            res.status(200).json({ weeklySalesData });
        } catch (error) {
            console.error("Error fetching weekly sales:", error);
            res.status(500).json({ error: "Failed to fetch weekly sales" });
        }
    },

    recentOrders: async (req, res) => {
        try {
            const recentOrders = await Order.findAll({
                attributes: ["order_id", "status", "createdAt"],
                include: [
                    {
                        model: OrderItems,
                        attributes: ["quantity"],
                        include: [
                            {
                                model: Product,
                                attributes: ["name", "price"],
                            },
                        ],
                    },
                ],
                order: [["createdAt", "DESC"]],
                limit: 5,
            });

            const transactions = recentOrders.map((order) => {
                const orderJson = order.toJSON();

                const totalNumber = (orderJson.OrderItems || []).reduce((sum, item) => {
                    const qty = Number(item.quantity || 0);
                    const price = Number(item.Product?.price || 0);
                    return sum + qty * price;
                }, 0);

                const items = (orderJson.OrderItems || [])
                    .map((item) => `${item.quantity}x ${item.Product?.name || "Unknown"}`)
                    .join(", ");

                return {
                    orderId: `#ORD-${String(orderJson.order_id).padStart(4, "0")}`,
                    time: new Date(orderJson.createdAt).toLocaleString("id-ID", {
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                    }),
                    items,
                    total: `Rp ${new Intl.NumberFormat("id-ID").format(totalNumber)}`,
                    status: orderJson.status === "Completed" ? "Paid" : "Preparing",
                };
            });

            res.status(200).json({ recentOrders: transactions });
        } catch (error) {
            console.error("Error fetching recent orders:", error);
            res.status(500).json({ error: "Failed to fetch recent orders" });
        }
    },

    customRangeDateRecentOrders: async (req, res) => {
        try {
            const { startDate, endDate } = req.body;
            const start = new Date(startDate);
            start.setHours(0, 0, 0, 0);

            const end = new Date(endDate);
            end.setHours(23, 59, 59, 999);
            const recentOrders = await Order.findAll({
                attributes: ["order_id", "status", "createdAt"],
                include: [
                    {
                        model: OrderItems,
                        attributes: ["quantity"],
                        include: [
                            {
                                model: Product,
                                attributes: ["name", "price"],
                            },
                        ],
                    },
                ],
                where: {
                    createdAt: {
                        [Op.gte]: start,
                        [Op.lte]: end,
                    },
                },
                order: [["createdAt", "DESC"]],
            });
            const transactions = recentOrders.map((order) => {
                const orderJson = order.toJSON();
                const totalNumber = (orderJson.OrderItems || []).reduce((sum, item) => {
                    const qty = Number(item.quantity || 0);
                    const price = Number(item.Product?.price || 0);
                    return sum + qty * price;
                }, 0);

                const items = (orderJson.OrderItems || [])
                    .map((item) => `${item.quantity}x ${item.Product?.name || "Unknown"}`)
                    .join(", ");
                return {
                    orderId: `#ORD-${String(orderJson.order_id).padStart(4, "0")}`,
                    time: new Date(orderJson.createdAt).toLocaleString("id-ID", {
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                    }),
                    items,
                    total: `Rp ${new Intl.NumberFormat("id-ID").format(totalNumber)}`,
                    status: orderJson.status === "Completed" ? "Paid" : "Preparing",
                };
            });
            res.status(200).json({ recentOrders: transactions });
        } catch (error) {
            console.error("Error fetching recent orders with custom date range:", error);
            res.status(500).json({ error: "Failed to fetch recent orders with custom date range" });
        }
    },

    customeRangeDateGrossProfit: async (req, res) => {
        try {
            const { startDate, endDate } = req.body;
            const start = new Date(startDate);
            start.setHours(0, 0, 0, 0);
            const end = new Date(endDate);
            end.setHours(23, 59, 59, 999);
            const grossProfit = await OrderItems.findOne({
                attributes: [
                    [
                        Sequelize.fn(
                            "SUM",
                            Sequelize.literal('"OrderItems"."quantity" * "Product"."price"')
                        ),
                        "grossProfit",
                    ],
                ],
                include: [
                    {
                        model: Order,
                        attributes: [],
                        where: {
                            createdAt: {
                                [Op.gte]: start,
                                [Op.lte]: end,
                            },
                            status: "Completed",
                        },
                    },
                    {
                        model: Product,
                        attributes: [],
                    },
                ],
                raw: true,
            });
            res.status(200).json({ grossProfit });
        } catch (error) {
            console.error("Error fetching gross profit with custom date range:", error);
            res.status(500).json({ error: "Failed to fetch gross profit with custom date range" });
        }
    },

    customRangeDateNetProfit: async (req, res) => {
        try {
            const { startDate, endDate } = req.body;
            const start = new Date(startDate);
            start.setHours(0, 0, 0, 0);
            const end = new Date(endDate);
            end.setHours(23, 59, 59, 999);
            const grossRow = await OrderItems.findOne({
                attributes: [
                    [
                        Sequelize.fn(
                            "SUM",
                            Sequelize.literal('"OrderItems"."quantity" * "Product"."price"')
                        ),
                        "grossProfit",
                    ],
                ],
                include: [
                    {
                        model: Order,
                        attributes: [],
                        where: {
                            createdAt: {
                                [Op.gte]: start,
                                [Op.lte]: end,
                            },
                            status: "Completed",
                        },
                    },
                    {
                        model: Product,
                        attributes: [],
                    },
                ],
                raw: true,
            });
            const grossProfit = Number(grossRow?.grossProfit ?? 0);

            const expenses = Number(
                (await Expense.sum("totalPrice", {
                    where: {
                        createdAt: {
                            [Op.gte]: start,
                            [Op.lte]: end,
                        },
                    },
                })) ?? 0
                );
            const netProfit = grossProfit - expenses;
            res.status(200).json({ netProfit });
        } catch (error) {
            console.error("Error fetching net profit with custom date range:", error);
            res.status(500).json({ error: "Failed to fetch net profit with custom date range" });
        }
    },

    mostOrderedProducts: async (req, res) => {
        try {
            const products = await OrderItems.findAll({
                attributes: [
                    "product_id",
                    [Sequelize.fn("SUM", Sequelize.col("quantity")), "totalOrdered"],
                ],
                include: [
                    {
                        model: Product,
                        attributes: ["name"],
                    },
                    {
                        model: Order,
                        attributes: [],
                        where: { status: "Completed" },
                    },
                ],
                group: ["OrderItems.product_id", "Product.product_id", "Product.name"],
                order: [[Sequelize.literal('"totalOrdered"'), "DESC"]],
                limit: 5,
                raw: true,
            });

            res.status(200).json({ mostOrderedProducts: products });
        } catch (error) {
            console.error("Error fetching most ordered products:", error);
            res.status(500).json({ error: "Failed to fetch most ordered products" });
        }
    },

    getAllOrders: async (req, res) => {
        try {
            const orders = await Order.findAll({
                include: ["OrderItems"],
                where: { status: "Pending" },
            });
            res.status(200).json({
                message: "Orders fetched successfully",
                orders: orders.map((order) => ({
                    order_id: String(order.order_id),
                    customer_name: order.customer_name,
                    tanggalOrder: order.createdAt
                        ? new Date(order.createdAt).toISOString().split("T")[0]
                        : "",
                    items: order.OrderItems
                        ? order.OrderItems.map((item) => ({
                            order_item_id: item.order_item_id,
                            product_id: item.product_id,
                            quantity: item.quantity,
                        }))
                        : [],
                })),
            });
        } catch (error) {
            console.error("Error fetching orders:", error);
            res.status(500).json({ error: "Failed to fetch orders" });
        }
    },

    createOrder: async (req, res) => {
        try {
            const { customer_name } = req.body;
            const newOrder = await Order.create({ customer_name, status: "Pending" });
            // Kembalikan order_id yang benar
            res.status(201).json({
                message: "Order created successfully",
                order_id: String(newOrder.order_id)  // <-- expose order_id
            });
        } catch (error) {
            console.error("Error creating order:", error);
            res.status(500).json({ error: "Failed to create order" });
        }
    },

    updateOrderItems: async (req, res) => {
        try {
            const { order_id, product_id, quantity } = req.body;

            const order = await Order.findByPk(order_id);
            if (!order) {
                return res.status(404).json({ error: "Order not found" });
            }

            const qty = Number(quantity);

            if (isNaN(qty) || qty <= 0) {
                await OrderItems.destroy({ where: { order_id, product_id } });
                return res.status(200).json({ message: "Order item removed successfully" });
            }

            const existingItem = await OrderItems.findOne({ where: { order_id, product_id } });

            if (existingItem) {
                await existingItem.update({ quantity: qty });
                return res.status(200).json({ message: "Order item updated successfully", OrderItem: existingItem });
            } else {
                const newOrderItem = await OrderItems.create({ order_id, product_id, quantity: qty });
                return res.status(201).json({ message: "Order item added successfully", OrderItem: newOrderItem });
            }

        } catch (error) {
            console.error("Error updating order items:", error);
            res.status(500).json({ error: "Failed to update order items" });
        }
    },

    finishOrder: async (req, res) => {
        try {
            const { id } = req.body;
            const order = await Order.findByPk(id);
            if (!order) {
                return res.status(404).json({ error: "Order not found" });
            }
            await order.update({ status: "Completed" });
            res.status(200).json({ message: "Order completed successfully", Order: order });
        } catch (error) {
            console.error("Error finishing order:", error);
            res.status(500).json({ error: "Failed to finish order" });
        }
    },

    deleteOrder: async (req, res) => {
        try {
            const { id } = req.body;
            const order = await Order.findByPk(id);
            if (!order) {
                return res.status(404).json({ error: "Order not found" });
            }
            await order.destroy();
            res.status(200).json({ message: "Order deleted successfully" });
        } catch (error) {
            console.error("Error deleting order:", error);
            res.status(500).json({ error: "Failed to delete order" });
        }
    }
};

export default OrderController;