const {Customer,validate} = require('../models/customer');
const express = require('express');
const router = express.Router();

const auth = require('../middleware/auth');
const admin = require('../middleware/admin');
const validateObjectId = require('../middleware/validateObjectId');
const asyncHandler = require('../middleware/async');
const notFound = require('../middleware/notFound');

router.get('/', [auth, admin], asyncHandler(async (req, res) => {
  const pageNum = parseInt(req.query.page, 10);
  const limitNum = parseInt(req.query.limit, 10);

  let query = Customer.find().sort('name');
  if (pageNum > 0 && limitNum > 0) {
    query = query.skip((pageNum - 1) * limitNum).limit(limitNum);
  }

  const customers = await query;
  res.send(customers);
}));

router.get('/:id', [auth, admin, validateObjectId], asyncHandler(async (req, res) => {
  const customer = await Customer.findById(req.params.id);
  if (!customer) return notFound('Customer')(req, res);
  res.send(customer);
}));

router.post('/', [auth, admin], asyncHandler(async (req, res) => {
  const { error } = validate(req.body); 
  if (error) return res.status(400).send(error.details[0].message);

  const customer = new Customer({
     name: req.body.name,
     phone: req.body.phone,
     isGold: req.body.isGold
     });
  await customer.save();
  
  res.send(customer);
}));

router.put('/:id', [auth, admin, validateObjectId], asyncHandler(async (req, res) => {
  const { error } = validate(req.body); 
  if (error) return res.status(400).send(error.details[0].message);

  const customer = await Customer.findByIdAndUpdate(req.params.id,
     { 
      name: req.body.name,
      isGold: req.body.isGold,
      phone: req.body.phone
     }, {
    new: true
  });

  if (!customer) return notFound('Customer')(req, res);
  
  res.send(customer);
}));

router.delete('/:id', [auth, admin, validateObjectId], asyncHandler(async (req, res) => {
  const customer = await Customer.findByIdAndDelete(req.params.id);
  if (!customer) return notFound('Customer')(req, res);
  res.send(customer);
}));

module.exports = router;