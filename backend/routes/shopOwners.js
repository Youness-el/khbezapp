import express from 'express';
import ShopOwner from '../models/ShopOwner.js';

const router = express.Router();

// GET all shop owners
router.get('/', async (req, res) => {
  try {
    const shopOwners = await ShopOwner.find();
    res.json(shopOwners);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST new shop owner
router.post('/', async (req, res) => {
  const shopOwner = new ShopOwner({
    name: req.body.name,
    contactInfo: req.body.contactInfo
  });

  try {
    const newShopOwner = await shopOwner.save();
    res.status(201).json(newShopOwner);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE a shop owner
router.delete('/:id', async (req, res) => {
  try {
    await ShopOwner.findByIdAndDelete(req.params.id);
    res.json({ message: 'Shop owner deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;