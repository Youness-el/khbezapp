import express from 'express';
import ExcelJS from 'exceljs';
import Transaction from '../models/Transaction.js';
import ShopOwner from '../models/ShopOwner.js';

const router = express.Router();

router.get('/:shopOwnerId', async (req, res) => {
  try {
    const { shopOwnerId } = req.params;
    const { startDate, endDate } = req.query;
    
    // Find shop owner
    const shopOwner = await ShopOwner.findById(shopOwnerId);
    if (!shopOwner) {
      return res.status(404).json({ message: 'Shop owner not found' });
    }
    
    // Build date filter
    let dateFilter = {};
    if (startDate && endDate) {
      dateFilter.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }
    
    // Get transactions
    const transactions = await Transaction.find({
      shopOwnerId,
      ...dateFilter
    }).sort({ date: 1 });
    
    // Create Excel workbook
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Transactions');
    
    // Add headers
    worksheet.columns = [
      { header: 'Date', key: 'date', width: 15 },
      { header: 'Quantity Taken', key: 'quantityTaken', width: 15 },
      { header: 'Quantity Returned', key: 'quantityReturned', width: 15 },
      { header: 'Loaves Sold', key: 'loavesSold', width: 15 },
      { header: 'Amount Owed (DH)', key: 'amountOwed', width: 15 },
      { header: 'Profit (DH)', key: 'profit', width: 15 },
      { header: 'Status', key: 'status', width: 15 }
    ];
    
    // Add data rows
    transactions.forEach(transaction => {
      worksheet.addRow({
        date: transaction.date.toLocaleDateString(),
        quantityTaken: transaction.quantityTaken,
        quantityReturned: transaction.quantityReturned,
        loavesSold: transaction.loavesSold,
        amountOwed: transaction.amountOwed,
        profit: transaction.profit,
        status: transaction.isPaid ? 'Paid' : 'Pending'
      });
    });
    
    // Add summary row
    const totalSold = transactions.reduce((sum, t) => sum + t.loavesSold, 0);
    const totalOwed = transactions.reduce((sum, t) => sum + (t.isPaid ? 0 : t.amountOwed), 0);
    const totalProfit = transactions.reduce((sum, t) => sum + t.profit, 0);
    
    worksheet.addRow([]);
    worksheet.addRow(['TOTALS', '', '', totalSold, totalOwed, totalProfit, '']);
    
    // Set response headers for file download
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=${shopOwner.name}_report.xlsx`);
    
    // Send the workbook
    await workbook.xlsx.write(res);
    res.end();
    
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;