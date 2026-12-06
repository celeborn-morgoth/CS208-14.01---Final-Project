/* =========================================================
   CUSTOMER COMMENTS CLIENT-SIDE ENHANCEMENTS
   Handles:
   1. Live character counter (max 500 chars)
   2. Whitespace-only & oversized input validation
   3. Rapid double-click prevention on Submit button
   4. Graceful UI error banner if the server/API is unreachable
   ========================================================= */

document.addEventListener('DOMContentLoaded', function() {
  const form = document.getElementById('comment-form');
  const authorInput = document.getElementById('author');
  const commentInput = document.getElementById('comment_text');
  const charCount = document.getElementById('char-count');
  const submitBtn = document.getElementById('submit-comment-btn');
  const container = document.querySelector('.comments-container');

  if (!form || !authorInput || !commentInput || !submitBtn) {
    return;
  }

  const MAX_AUTHOR_LEN = 60;
  const MAX_COMMENT_LEN = 500;
  let isSubmitting = false;

  /* Helper: Show or update a friendly error alert banner at the top of the page */
  function showClientError(message) {
    let alertBox = document.querySelector('.alert-error');
    if (!alertBox) {
      alertBox = document.createElement('div');
      alertBox.className = 'alert-error';
      alertBox.setAttribute('role', 'alert');
      const p = document.createElement('p');
      alertBox.appendChild(p);
      container.insertBefore(alertBox, container.firstChild);
    }
    alertBox.querySelector('p').textContent = message;
    alertBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  /* 1. Live character counter */
  function updateCharCounter() {
    const currentLen = commentInput.value.length;
    if (charCount) {
      charCount.textContent = `${currentLen} / ${MAX_COMMENT_LEN} characters`;
      charCount.style.color = currentLen > MAX_COMMENT_LEN ? '#D93025' : '#555555';
    }
  }

  updateCharCounter();
  commentInput.addEventListener('input', updateCharCounter);

  /* 2. Form submission handler (double-click protection + edge cases) */
  form.addEventListener('submit', async function(event) {
    event.preventDefault();

    // Prevent rapid double-clicking while a request is already in flight
    if (isSubmitting) {
      return;
    }

    const trimmedAuthor = authorInput.value.trim();
    const trimmedComment = commentInput.value.trim();

    // Edge Case: reject empty or whitespace-only submissions
    if (!trimmedAuthor || !trimmedComment) {
      showClientError('Please enter both your name and a comment (whitespace-only submissions are not allowed).');
      return;
    }

    // Edge Case: reject extremely long inputs (e.g., 10,000 characters)
    if (trimmedAuthor.length > MAX_AUTHOR_LEN) {
      showClientError(`Name must be ${MAX_AUTHOR_LEN} characters or fewer.`);
      return;
    }

    if (trimmedComment.length > MAX_COMMENT_LEN) {
      showClientError(`Comment must be ${MAX_COMMENT_LEN} characters or fewer (currently ${trimmedComment.length} characters).`);
      return;
    }

    // Lock submit button immediately to prevent duplicate submissions
    isSubmitting = true;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Posting...';

    try {
      // Send URL-encoded form body so Express's built-in urlencoded parser reads it seamlessly
      const formBody = new URLSearchParams({
        author: trimmedAuthor,
        comment_text: trimmedComment
      });

      const response = await fetch('/comments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: formBody.toString()
      });

      if (!response.ok) {
        // Server responded with a 400 or 500 error page; render its friendly message
        const htmlText = await response.text();
        const parser = new DOMParser();
        const doc = parser.parseFromString(htmlText, 'text/html');
        const serverAlert = doc.querySelector('.alert-error p');
        const errorText = serverAlert
          ? serverAlert.textContent
          : 'Unable to save your comment right now. Please try again.';
        showClientError(errorText);

        isSubmitting = false;
        submitBtn.disabled = false;
        submitBtn.textContent = 'Post Comment';
        return;
      }

      // Success: reload Page 1 so the user sees their newly posted comment at the top
      window.location.href = '/comments?page=1';
    } catch (networkError) {
      // Edge Case: server/api is unreachable or offline
      console.error('Network error submitting comment:', networkError);
      showClientError('Unable to reach the Downtown Donuts server. Please check your connection and try again.');

      isSubmitting = false;
      submitBtn.disabled = false;
      submitBtn.textContent = 'Post Comment';
    }
  });
    /* 3. Keyboard Accessibility: press Escape to dismiss error alert or blur active input */
  document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape') {
      const alertBox = document.querySelector('.alert-error');
      if (alertBox) {
        alertBox.remove();
      } else if (document.activeElement && form.contains(document.activeElement)) {
        document.activeElement.blur();
      }
    }
  });

});

