var express = require('express');
var router = express.Router();

/* GET Landing Page (replaces starter TODO query) */
router.get('/', function(req, res) {
  res.render('index', { title: 'Home' });
});

/* GET Menu Page */
router.get('/menu', function(req, res) {
  res.render('menu', { title: 'Menu' });
});

/* GET About Us Page */
router.get('/about', function(req, res) {
  res.render('about', { title: 'About Us' });
});

/* GET Customer Comments Page (placeholder until database setup) */
router.get('/comments', function(req, res) {
  res.render('comments', { title: 'Customer Comments', comments: [] });
});

module.exports = router;
