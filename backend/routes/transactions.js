import express from 'express';
import Transaction from '../models/Transaction.js';

const router = express.Router();

// GET all transactions for a shop owner
router.get('/:shopOwnerId', async (req, res) => {
  try {
    const transactions = await Transaction.find({ 
      shopOwnerId: req.params.shopOwnerId 
    }).sort({ date: -1 });
    res.json(transactions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET all transactions (for stats page)
router.get('/', async (req, res) => {
  try {
    const transactions = await Transaction.find()
      .populate('shopOwnerId')
      .sort({ date: -1 });
    res.json(transactions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST new transaction
router.post('/', async (req, res) => {
  const { shopOwnerId, quantityTaken, quantityReturned } = req.body;
  
  // Calculate values based on business logic
  const loavesSold = quantityTaken - quantityReturned;
  const amountOwed = loavesSold * 1.6;
  const profit = loavesSold * 0.4;

  const transaction = new Transaction({
    shopOwnerId,
    quantityTaken,
    quantityReturned,
    loavesSold,
    amountOwed,
    profit
  });

  try {
    const newTransaction = await transaction.save();
    res.status(201).json(newTransaction);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PATCH update transaction (mark as paid)
router.patch('/:id', async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id);
    if (transaction) {
      transaction.isPaid = req.body.isPaid;
      const updatedTransaction = await transaction.save();
      res.json(updatedTransaction);
    }
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

export default router;