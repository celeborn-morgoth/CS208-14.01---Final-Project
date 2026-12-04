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

/* GET Customer Comments Page (fetches comments ordered newest first) */
router.get('/comments', function(req, res) {
  const sql = 'SELECT id, author, comment_text, created_at FROM comments ORDER BY created_at DESC, id DESC;';

  req.db.query(sql, function(err, results) {
    if (err) {
      console.error('Error fetching comments:', err);
      return res.status(500).render('comments', {
        title: 'Customer Comments',
        comments: [],
        errorMessage: 'Sorry, we could not load customer comments right now. Please try again later.'
      });
    }

    res.render('comments', {
      title: 'Customer Comments',
      comments: results,
      errorMessage: null
    });
  });
});


module.exports = router;
