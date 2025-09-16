import Customer from "../models/Customer.js";
import Order from "../models/Order.js";

const PRICE_PER_UNIT = 1.57;
const PROFIT_PER_UNIT = 0.4;

// Create customer
export const createCustomer = async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ error: "Name is required" });
    const customer = new Customer({ name });
    await customer.save();
    res.status(201).json(customer);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error creating customer" });
  }
};

// Get all customers
export const getCustomers = async (req, res) => {
  try {
    const customers = await Customer.find().sort({ name: 1 });
    res.json(customers);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error fetching customers" });
  }
};

// Get one customer + orders + payments
export const getCustomer = async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id);
    if (!customer) return res.status(404).json({ error: "Customer not found" });

    const orders = await Order.find({ customer: req.params.id }).sort({ date: -1 });

    res.json({ customer, orders });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error fetching customer" });
  }
};

// Update customer name
export const updateCustomer = async (req, res) => {
  try {
    const { name } = req.body;
    const updated = await Customer.findByIdAndUpdate(req.params.id, { name }, { new: true });
    if (!updated) return res.status(404).json({ error: "Customer not found" });
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error updating customer" });
  }
};

// Delete customer and their orders
export const deleteCustomer = async (req, res) => {
  try {
    await Order.deleteMany({ customer: req.params.id });
    await Customer.findByIdAndDelete(req.params.id);
    res.json({ message: "Customer and orders deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error deleting customer" });
  }
};

// Add transaction (order)
export const addTransaction = async (req, res) => {
  try {
    const { quantity, returned } = req.body;
    if (typeof quantity !== "number") return res.status(400).json({ error: "quantity must be a number" });

    const order = new Order({
      customer: req.params.id,
      quantity,
      returned: returned || 0,
      date: new Date(),
      paid: false,
    });

    await order.save();
    res.status(201).json(order);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error adding transaction" });
  }
};

// Mark as paid: compute remaining balance and record payment, mark orders paid
export const markAsPaid = async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id);
    if (!customer) return res.status(404).json({ error: "Customer not found" });

    const unpaidOrders = await Order.find({ customer: req.params.id, paid: false });

    const totalUnits = unpaidOrders.reduce((sum, o) => sum + ((o.quantity || 0) - (o.returned || 0)), 0);
    const totalAmount = +(totalUnits * PRICE_PER_UNIT).toFixed(2);

    if (totalAmount <= 0) {
      // nothing to pay
      return res.json({ message: "No outstanding amount", paidAmount: 0 });
    }

    // record payment in customer.payments
    customer.payments.push({ date: new Date(), amount: totalAmount });
    await customer.save();

    // mark those orders as paid
    await Order.updateMany({ customer: req.params.id, paid: false }, { $set: { paid: true } });

    res.json({ message: "Marked as paid", paidAmount: totalAmount });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error marking as paid" });
  }
};