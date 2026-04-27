import VendorPaymentModel from '../models/vendorPaymentModel.js';
import FinancialsModel from '../models/financialsModel.js';
import VendorModel from '../models/vendorModel.js';

/**
 * GET /api/payments
 */
export const getPayments = async (req, res, next) => {
  try {
    const vendor = await VendorModel.findByUserId(req.user.id);
    if (!vendor) return res.status(404).json({ error: 'Vendor profile not found.' });

    const { page = 1, limit = 10, status, startDate, endDate } = req.query;

    const result = await VendorPaymentModel.findByVendor(vendor.id, {
      page: parseInt(page),
      limit: parseInt(limit),
      status,
      startDate,
      endDate,
    });

    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/payments/stats
 */
export const getPaymentStats = async (req, res, next) => {
  try {
    const vendor = await VendorModel.findByUserId(req.user.id);
    if (!vendor) return res.status(404).json({ error: 'Vendor profile not found.' });

    const stats = await VendorPaymentModel.getStats(vendor.id);
    res.status(200).json(stats);
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/payments/export
 */
export const exportPayments = async (req, res, next) => {
  try {
    const vendor = await VendorModel.findByUserId(req.user.id);
    if (!vendor) return res.status(404).json({ error: 'Vendor profile not found.' });

    const payments = await VendorPaymentModel.findAllForExport(vendor.id);

    // Generate CSV
    const headers = 'Date,Booking,Transaction ID,Amount (₹),Status\n';
    const rows = payments.map(p => {
      const date = new Date(p.created_at).toLocaleDateString('en-IN');
      const booking = p.event_type || 'N/A';
      const txnId = p.transaction_id || 'N/A';
      const amount = (p.amount / 100).toFixed(2);
      return `${date},${booking},${txnId},${amount},${p.status}`;
    }).join('\n');

    const csv = headers + rows;

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=payments_export.csv');
    res.status(200).send(csv);
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/payments/withdraw
 */
export const withdrawFunds = async (req, res, next) => {
  try {
    const vendor = await VendorModel.findByUserId(req.user.id);
    if (!vendor) return res.status(404).json({ error: 'Vendor profile not found.' });

    const { amount } = req.body;
    if (!amount || amount <= 0) {
      return res.status(400).json({ error: 'Valid amount is required.' });
    }

    // Validate vendor has payout info
    const financials = await FinancialsModel.findRaw(vendor.id);
    if (!financials || (!financials.account_number && !financials.upi_id)) {
      return res.status(400).json({ error: 'Please add your bank account or UPI ID before withdrawing.' });
    }

    // Validate amount <= pending settlement
    const stats = await VendorPaymentModel.getStats(vendor.id);
    if (amount > stats.pendingSettlement) {
      return res.status(400).json({ error: 'Withdrawal amount exceeds pending settlement.' });
    }

    await VendorPaymentModel.create({
      vendor_id: vendor.id,
      amount,
      status: 'PENDING',
    });

    res.status(200).json({ success: true, message: 'Withdrawal request submitted.' });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/vendor/financials
 */
export const getFinancials = async (req, res, next) => {
  try {
    const vendor = await VendorModel.findByUserId(req.user.id);
    if (!vendor) return res.status(404).json({ error: 'Vendor profile not found.' });

    const financials = await FinancialsModel.findByVendor(vendor.id);
    res.status(200).json({ financials: financials || {} });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/vendor/financials
 */
export const updateFinancials = async (req, res, next) => {
  try {
    const vendor = await VendorModel.findByUserId(req.user.id);
    if (!vendor) return res.status(404).json({ error: 'Vendor profile not found.' });

    const {
      account_holder_name, account_number, ifsc_code,
      bank_name, upi_id, accepts_cash, qr_code_url,
    } = req.body;

    const updates = {};
    if (account_holder_name !== undefined) updates.account_holder_name = account_holder_name;
    if (account_number !== undefined) updates.account_number = account_number;
    if (ifsc_code !== undefined) updates.ifsc_code = ifsc_code;
    if (upi_id !== undefined) updates.upi_id = upi_id;
    if (accepts_cash !== undefined) updates.accepts_cash = accepts_cash;
    if (qr_code_url !== undefined) updates.qr_code_url = qr_code_url;

    // Auto-fill bank name from IFSC API if ifsc_code provided
    if (ifsc_code && !bank_name) {
      try {
        const ifscBase = process.env.IFSC_API_BASE || 'https://ifsc.razorpay.com';
        const response = await fetch(`${ifscBase}/${ifsc_code}`);
        if (response.ok) {
          const data = await response.json();
          updates.bank_name = data.BANK || bank_name || '';
        }
      } catch (e) {
        // IFSC lookup failed, use provided bank_name or skip
        if (bank_name) updates.bank_name = bank_name;
      }
    } else if (bank_name !== undefined) {
      updates.bank_name = bank_name;
    }

    const financials = await FinancialsModel.upsert(vendor.id, updates);
    res.status(200).json({ financials });
  } catch (error) {
    next(error);
  }
};
