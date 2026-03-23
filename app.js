
const express = require('express');
const path = require('path');
const { check, validationResult } = require('express-validator');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: false }));

app.get('/', (req, res) => {
  res.render('form', {
    errors: [],
    data: {
      name: '',
      email: '',
      phone: '',
      postcode: '',
      lunch: '',
      tickets: '',
      campus: ''
    },
    result: null
  });
});

app.post('/submit', [
  check('name').trim().notEmpty().withMessage('Name is required'),
  check('email').trim().notEmpty().withMessage('Email is required'),
  check('lunch').notEmpty().withMessage('You did not select any value for lunch'),
  check('tickets').notEmpty().withMessage('Please select number of tickets'),
  check('campus').notEmpty().withMessage('Please select a campus'),
  check('postcode')
    .trim()
    .customSanitizer(value => value.toUpperCase())
    .matches(/^[A-Z][0-9][A-Z]\s[0-9][A-Z][0-9]$/)
    .withMessage('Post code is not in correct format'),
  check('phone')
    .trim()
    .matches(/^\(?(\d{3})\)?[\.\-\/\s]?(\d{3})[\.\-\/\s]?(\d{4})$/)
    .withMessage('Phone is not in correct format')
], (req, res) => {
  const errors = validationResult(req);

  const data = {
    name: req.body.name || '',
    email: req.body.email || '',
    phone: req.body.phone || '',
    postcode: req.body.postcode ? req.body.postcode.toUpperCase() : '',
    lunch: req.body.lunch || '',
    tickets: req.body.tickets || '',
    campus: req.body.campus || ''
  };

  if (!errors.isEmpty()) {
    return res.render('form', {
      errors: errors.array(),
      data,
      result: null
    });
  }

  const tickets = parseInt(req.body.tickets, 10);
  let subtotal = 0;

  if (tickets > 0) {
    subtotal = 100 * tickets;
  }

  if (req.body.lunch === 'yes') {
    subtotal += 60;
  }

  const tax = subtotal * 0.13;
  const total = subtotal + tax;

  res.render('form', {
    errors: [],
    data,
    result: {
      name: data.name,
      email: data.email,
      lunch: data.lunch,
      campus: data.campus,
      subtotal,
      tax,
      total
    }
  });
});

app.listen(3000, () => {
  console.log('Server running on http://localhost:3000');
});
