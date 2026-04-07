// Share Modal functionality
// Safely handles cases where DOM elements might not exist
// This script is optional and will silently fail if elements don't exist

(function() {
  'use strict';
  
  // Early return if document is not available
  if (typeof document === 'undefined' || document === null) {
    return;
  }
  
  // Wait for DOM to be ready
  function initShareModal() {
    try {
      // Common selectors for share modal elements
      const shareButton = document.querySelector('[data-share-button]') || 
                          document.querySelector('.share-button') ||
                          document.querySelector('#share-button');
      
      const shareModal = document.querySelector('[data-share-modal]') ||
                         document.querySelector('.share-modal') ||
                         document.querySelector('#share-modal');
      
      const shareCloseButton = document.querySelector('[data-share-close]') ||
                                document.querySelector('.share-close') ||
                                document.querySelector('#share-close');
      
      // If no elements found, silently exit (this is expected in React apps)
      if (!shareButton && !shareModal && !shareCloseButton) {
        return;
      }
      
      // Only add event listeners if elements exist and are valid
      if (shareButton && shareButton !== null && typeof shareButton.addEventListener === 'function') {
        try {
          shareButton.addEventListener('click', function(e) {
            try {
              e.preventDefault();
              if (shareModal && shareModal !== null && typeof shareModal.classList !== 'undefined' && shareModal.classList) {
                shareModal.classList.add('active');
                if (typeof shareModal.style !== 'undefined' && shareModal.style) {
                  shareModal.style.display = 'block';
                }
              }
            } catch (innerErr) {
              // Silently ignore errors
            }
          });
        } catch (err) {
          // Silently ignore errors
        }
      }
      
      if (shareCloseButton && shareCloseButton !== null && shareModal && shareModal !== null && typeof shareCloseButton.addEventListener === 'function') {
        try {
          shareCloseButton.addEventListener('click', function(e) {
            try {
              e.preventDefault();
              if (shareModal && shareModal !== null && typeof shareModal.classList !== 'undefined' && shareModal.classList) {
                shareModal.classList.remove('active');
                if (typeof shareModal.style !== 'undefined' && shareModal.style) {
                  shareModal.style.display = 'none';
                }
              }
            } catch (innerErr) {
              // Silently ignore errors
            }
          });
        } catch (err) {
          // Silently ignore errors
        }
      }
      
      // Close modal when clicking outside
      if (shareModal && shareModal !== null && typeof shareModal.addEventListener === 'function') {
        try {
          shareModal.addEventListener('click', function(e) {
            try {
              if (e && e.target === shareModal && shareModal !== null && typeof shareModal.classList !== 'undefined' && shareModal.classList) {
                shareModal.classList.remove('active');
                if (typeof shareModal.style !== 'undefined' && shareModal.style) {
                  shareModal.style.display = 'none';
                }
              }
            } catch (innerErr) {
              // Silently ignore errors
            }
          });
        } catch (err) {
          // Silently ignore errors
        }
      }
    } catch (error) {
      // Silently fail if elements don't exist (expected in React apps)
      return;
    }
  }
  
  // Initialize when DOM is ready
  try {
    if (document.readyState === 'loading') {
      if (typeof document.addEventListener === 'function') {
        document.addEventListener('DOMContentLoaded', initShareModal);
      }
    } else {
      initShareModal();
    }
  } catch (error) {
    // Silently ignore initialization errors
  }
})();

