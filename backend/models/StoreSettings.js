const mongoose = require('mongoose');

const CourierPartnerSchema = new mongoose.Schema({
  id: { type: String, required: true },
  name: { type: String, required: true, trim: true },
  code: { type: String, required: true, trim: true },
  trackingUrlTemplate: { type: String, default: '' },
  baseRate: { type: Number, default: 0, min: 0 },
  estimatedDays: { type: String, default: '3-5 business days' },
  isActive: { type: Boolean, default: true },
}, { _id: false });

const PaymentGatewaySchema = new mongoose.Schema({
  id: { type: String, required: true },
  name: { type: String, required: true, trim: true },
  provider: {
    type: String,
    enum: ['razorpay', 'cashfree', 'phonepe', 'upi_manual', 'card', 'cod'],
    required: true,
  },
  publicKey: { type: String, default: '' },
  label: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  isActive: { type: Boolean, default: true },
  minOrderAmount: { type: Number, default: 0 },
  maxOrderAmount: { type: Number, default: 50000 },
}, { _id: false });

const StoreSettingsSchema = new mongoose.Schema({
  key: { type: String, default: 'default', unique: true },
  courierPartners: {
    type: [CourierPartnerSchema],
    default: [
      {
        id: 'delhivery',
        name: 'Delhivery Express',
        code: 'DELHIVERY',
        trackingUrlTemplate: 'https://www.delhivery.com/track/package/{awb}',
        baseRate: 0,
        estimatedDays: '3-5 business days',
        isActive: true,
      },
      {
        id: 'bluedart',
        name: 'BlueDart Air',
        code: 'BLUEDART',
        trackingUrlTemplate: 'https://www.bluedart.com/tracking?trackNo={awb}',
        baseRate: 99,
        estimatedDays: '2-3 business days',
        isActive: true,
      },
      {
        id: 'dtdc',
        name: 'DTDC Courier',
        code: 'DTDC',
        trackingUrlTemplate: 'https://www.dtdc.in/tracking.asp?strCnno={awb}',
        baseRate: 60,
        estimatedDays: '4-6 business days',
        isActive: true,
      },
      {
        id: 'indiapost',
        name: 'India Post Speed Post',
        code: 'INDIAPOST',
        trackingUrlTemplate: 'https://www.indiapost.gov.in/_layouts/15/dop.portal.tracking/trackconsignment.aspx',
        baseRate: 0,
        estimatedDays: '5-7 business days',
        isActive: false,
      },
    ],
  },
  paymentGateways: {
    type: [PaymentGatewaySchema],
    default: [
      {
        id: 'upi',
        name: 'UPI / QR Instant Pay',
        provider: 'upi_manual',
        publicKey: '',
        label: 'UPI / PhonePe / Google Pay',
        description: 'Zero-fee instant UPI payment',
        isActive: true,
        minOrderAmount: 0,
        maxOrderAmount: 100000,
      },
      {
        id: 'razorpay',
        name: 'Razorpay (Cards / UPI / Netbanking)',
        provider: 'razorpay',
        publicKey: '',
        label: 'Credit / Debit Card & Netbanking',
        description: 'Secured by Razorpay',
        isActive: true,
        minOrderAmount: 0,
        maxOrderAmount: 200000,
      },
      {
        id: 'cod',
        name: 'Cash on Delivery',
        provider: 'cod',
        publicKey: '',
        label: 'Cash on Delivery (COD)',
        description: 'Pay in cash or UPI upon delivery',
        isActive: true,
        minOrderAmount: 0,
        maxOrderAmount: 15000,
      },
    ],
  },
  shippingConfig: {
    freeShippingThreshold: { type: Number, default: 499 },
    defaultShippingCost: { type: Number, default: 99 },
  },
  festiveTheme: {
    activeTheme: {
      type: String,
      enum: ['none', 'diwali', 'new_year', 'pongal', 'valentines', 'akshaya_tritiya', 'navratri', 'wedding', 'christmas'],
      default: 'none',
    },
    customBannerText: { type: String, default: '' },
    intensity: { type: String, enum: ['subtle', 'festive'], default: 'subtle' },
  },
}, {
  timestamps: true,
});

const StoreSettings = mongoose.models.StoreSettings || mongoose.model('StoreSettings', StoreSettingsSchema);

module.exports = { StoreSettings, StoreSettingsSchema };
