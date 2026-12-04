var express = require('express');
var router = express.Router();

/* Helper: Encode HTML special characters to prevent XSS */
function sanitizeInput(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/* Helper: Render Customer Comments page so it doesn't allow more than 10 and the others on next pages */
function renderCommentsPage(req, res, statusCode, options = {}) {
  const PAGE_SIZE = 10;
  const requestedPage = parseInt(req.query.page, 10);
  const currentPage = Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;

  const countSql = 'SELECT COUNT(*) AS total FROM comments;';
  req.db.query(countSql, function(countErr, countResults) {
    if (countErr) {
      console.error('Error counting comments:', countErr);
      return res.status(500).render('comments', {
        title: 'Customer Comments',
        comments: [],
        currentPage: 1,
        totalPages: 1,
        totalComments: 0,
        errorMessage: options.errorMessage || 'Sorry, we could not load customer comments right now. Please try again later.',
        formData: options.formData || { author: '', comment_text: '' }
      });
    }

    const totalComments = countResults[0].total;
    const totalPages = Math.max(1, Math.ceil(totalComments / PAGE_SIZE));
    const safePage = Math.min(currentPage, totalPages);
    const offset = (safePage - 1) * PAGE_SIZE;

    const fetchSql = 'SELECT id, author, comment_text, created_at FROM comments ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?;';
    req.db.query(fetchSql, [PAGE_SIZE, offset], function(fetchErr, results) {
      if (fetchErr) {
        console.error('Error fetching paginated comments:', fetchErr);
        return res.status(500).render('comments', {
          title: 'Customer Comments',
          comments: [],
          currentPage: 1,
          totalPages: 1,
          totalComments: 0,
          errorMessage: options.errorMessage || 'Sorry, we could not load customer comments right now. Please try again later.',
          formData: options.formData || { author: '', comment_text: '' }
        });
      }

      return res.status(statusCode).render('comments', {
        title: 'Customer Comments',
        comments: results,
        currentPage: safePage,
        totalPages: totalPages,
        totalComments: totalComments,
        errorMessage: options.errorMessage || null,
        formData: options.formData || { author: '', comment_text: '' }
      });
    });
  });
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

/* GET Customer Comments Page (paginated, 10 comments per page) */
router.get('/comments', function(req, res) {
  renderCommentsPage(req, res, 200);
});

/* POST Customer Comment (with server-side validation, sanitization & error handling) */
router.post('/comments', function(req, res) {
  const rawAuthor = typeof req.body.author === 'string' ? req.body.author.trim() : '';
  const rawComment = typeof req.body.comment_text === 'string' ? req.body.comment_text.trim() : '';

  const MAX_AUTHOR_LEN = 60;
  const MAX_COMMENT_LEN = 500;

  let validationError = null;
  if (!rawAuthor || !rawComment) {
    validationError = 'Please enter both your name and a comment (whitespace-only submissions are not allowed).';
  } else if (rawAuthor.length > MAX_AUTHOR_LEN) {
    validationError = `Name must be ${MAX_AUTHOR_LEN} characters or fewer.`;
  } else if (rawComment.length > MAX_COMMENT_LEN) {
    validationError = `Comment must be ${MAX_COMMENT_LEN} characters or fewer (you entered ${rawComment.length} characters).`;
  }

  if (validationError) {
    return renderCommentsPage(req, res, 400, {
      errorMessage: validationError,
      formData: { author: rawAuthor, comment_text: rawComment }
    });
  }

  const cleanAuthor = sanitizeInput(rawAuthor);
  const cleanComment = sanitizeInput(rawComment);

  const insertSql = 'INSERT INTO comments (author, comment_text) VALUES (?, ?);';
  req.db.query(insertSql, [cleanAuthor, cleanComment], function(err) {
    if (err) {
      console.error('Error saving comment:', err);
      return renderCommentsPage(req, res, 500, {
        errorMessage: 'Unable to save your comment right now due to a server issue. Please try again shortly.',
        formData: { author: rawAuthor, comment_text: rawComment }
      });
    }

    // Redirect to Page 1 so the user immediately sees their newly posted comment at the top
    res.redirect('/comments?page=1');
  });
});

module.exports = router;
