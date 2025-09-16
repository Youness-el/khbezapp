import express from "express";
import Order from "../models/Order.js";

const router = express.Router();

/**
 * GET /api/customers/stats/all
 * Returns array of days with customers map and totals
 */
router.get("/customers/stats/all", async (req, res) => {
  try {
    const orders = await Order.find().populate("customer");

    const map = {};

    orders.forEach((o) => {
      const date = o.date.toISOString().split("T")[0]; // YYYY-MM-DD
      if (!map[date]) map[date] = { date, customers: {} };

      const name = o.customer?.name || "Unknown";
      const qty = (o.quantity || 0) - (o.returned || 0);
      map[date].customers[name] = (map[date].customers[name] || 0) + qty;
    });

    const arr = Object.values(map).sort((a, b) => a.date.localeCompare(b.date));

    // add total fields
    const formatted = arr.map((day) => {
      const totalUnits = Object.values(day.customers).reduce((s, v) => s + v, 0);
      return {
        ...day,
        totalUnits,
        totalPrice: +(totalUnits * 1.57).toFixed(2),
        netProfit: +(totalUnits * 0.4).toFixed(2),
      };
    });

    res.json(formatted);
  } catch (err) {
    console.error("Stats error:", err);
    res.status(500).json({ error: "Error generating stats" });
  }
});

export default router;