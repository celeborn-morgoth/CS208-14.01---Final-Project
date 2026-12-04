var express = require('express');
var router = express.Router();

/* Helper: Strip HTML tags / encode special characters to prevent XSS */
function sanitizeInput(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/* GET Landing Page */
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

/* GET Customer Comments Page (queries MySQL comments table) */
router.get('/comments', function(req, res) {
  const sql = 'SELECT id, author, comment_text, created_at FROM comments ORDER BY created_at DESC, id DESC;';

  req.db.query(sql, function(err, results) {
    if (err) {
      console.error('Error fetching comments:', err);
      return res.status(500).render('comments', {
        title: 'Customer Comments',
        comments: [],
        errorMessage: 'Sorry, we could not load customer comments right now. Please try again later.',
        formData: { author: '', comment_text: '' }
      });
    }

    res.render('comments', {
      title: 'Customer Comments',
      comments: results,
      errorMessage: null,
      formData: { author: '', comment_text: '' }
    });
  });
});

/* POST Customer Comment (with server-side validation, sanitization & error handling) */
router.post('/comments', function(req, res) {
  // 1. Extract and trim whitespace from both fields
  const rawAuthor = typeof req.body.author === 'string' ? req.body.author.trim() : '';
  const rawComment = typeof req.body.comment_text === 'string' ? req.body.comment_text.trim() : '';

  const MAX_AUTHOR_LEN = 60;
  const MAX_COMMENT_LEN = 500;

  // 2. Server-side validation: reject empty / whitespace-only inputs & enforce max lengths
  let validationError = null;
  if (!rawAuthor || !rawComment) {
    validationError = 'Please enter both your name and a comment (whitespace-only submissions are not allowed).';
  } else if (rawAuthor.length > MAX_AUTHOR_LEN) {
    validationError = `Name must be ${MAX_AUTHOR_LEN} characters or fewer.`;
  } else if (rawComment.length > MAX_COMMENT_LEN) {
    validationError = `Comment must be ${MAX_COMMENT_LEN} characters or fewer (you entered ${rawComment.length} characters).`;
  }

  // If validation fails, re-fetch existing comments and display a friendly error message
  if (validationError) {
    const fetchSql = 'SELECT id, author, comment_text, created_at FROM comments ORDER BY created_at DESC, id DESC;';
    return req.db.query(fetchSql, function(fetchErr, results) {
      return res.status(400).render('comments', {
        title: 'Customer Comments',
        comments: fetchErr ? [] : results,
        errorMessage: validationError,
        formData: { author: rawAuthor, comment_text: rawComment }
      });
    });
  }

  // 3. Sanitize inputs to neutralize HTML/script injection (XSS)
  const cleanAuthor = sanitizeInput(rawAuthor);
  const cleanComment = sanitizeInput(rawComment);

  // 4. Insert into MySQL using parameterized query (prevents SQL injection); created_at is generated server-side
  const insertSql = 'INSERT INTO comments (author, comment_text) VALUES (?, ?);';
  req.db.query(insertSql, [cleanAuthor, cleanComment], function(err) {
    if (err) {
      console.error('Error saving comment:', err);
      const fetchSql = 'SELECT id, author, comment_text, created_at FROM comments ORDER BY created_at DESC, id DESC;';
      return req.db.query(fetchSql, function(fetchErr, results) {
        return res.status(500).render('comments', {
          title: 'Customer Comments',
          comments: fetchErr ? [] : results,
          errorMessage: 'Unable to save your comment right now due to a server issue. Please try again shortly.',
          formData: { author: rawAuthor, comment_text: rawComment }
        });
      });
    }

    // Redirect back to /comments (Post/Redirect/Get pattern prevents duplicate form resubmission on refresh)
    res.redirect('/comments');
  });
});

module.exports = router;
