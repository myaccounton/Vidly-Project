const auth = require('../middleware/auth');
const bcrypt = require('bcrypt');
const crypto = require('crypto');
const _ = require('lodash');
const {User,validate} = require('../models/user');
const mongoose = require('mongoose');
const express = require('express');
const asyncHandler = require('../middleware/async');
const createRateLimiter = require('../middleware/rateLimit');
const constants = require('../utils/constants');
const router = express.Router();

const registerRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: 'Too many registration attempts. Please try again later.'
});

const { Customer } = require('../models/customer');

router.get('/me', auth, asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id).select('-password');
    if (!user) return res.status(404).send('User not found.');

    const customer = await Customer.findOne({ userId: req.user._id });
    
    res.send({
      ...user.toObject(),
      isGold: customer ? customer.isGold : false
    });
}));

router.post('/me/upgrade', auth, asyncHandler(async (req, res) => {
    const {
      paymentMethod,
      paymentReference,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature
    } = req.body || {};

    let isPaymentVerified = false;

    if (razorpay_order_id && razorpay_payment_id && razorpay_signature && process.env.RAZORPAY_KEY_SECRET) {
      const expectedSignature = crypto
        .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest('hex');
      isPaymentVerified = expectedSignature === razorpay_signature;
    } else if (
      ['upi', 'card', 'cash'].includes(String(paymentMethod || '').toLowerCase()) &&
      typeof paymentReference === 'string' &&
      paymentReference.trim().length >= 4
    ) {
      isPaymentVerified = true;
    }

    if (!isPaymentVerified) {
      return res.status(400).send('Verified payment details are required to upgrade to Gold.');
    }

    let customer = await Customer.findOne({ userId: req.user._id });
    
    if (!customer) {
        const user = await User.findById(req.user._id);
        customer = new Customer({
            name: user.name,
            phone: '0000000000',
            userId: user._id,
            isGold: true
        });
    } else {
        customer.isGold = true;
    }
    
    await customer.save();
    res.send(customer);
}));

router.post('/', registerRateLimiter, asyncHandler(async (req, res) => {
    const { error } = validate(req.body); 
    if (error) return res.status(400).send(error.details[0].message);
    
    let user = await User.findOne({ email:req.body.email});
    if(user) return res.status(400).send(constants.ERRORS.USER_EXISTS);

    user = new User(_.pick(req.body,['name','email','password']));
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(user.password,salt);
    await user.save();

    const token = user.generateAuthToken();
    res
    .header('x-auth-token',token)
    .header('access-control-expose-headers','x-auth-token')
    .send(_.pick(user,['id','name','email']));
}));

module.exports = router;