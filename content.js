// Password Manager Fixer Content Script
let fixedFieldsCount = 0;
let isEnabled = true;

// Check if extension is enabled
chrome.storage.sync.get(['enabled'], function(result) {
  isEnabled = result.enabled !== false;
  if (isEnabled) {
    initializeFixer();
  }
});

function initializeFixer() {
  console.log('[Password Manager Fixer] Initializing...');
  
  // Fix existing fields
  fixPasswordFields();
  
  // Set up mutation observer for dynamically added fields
  setupMutationObserver();
  
  console.log('[Password Manager Fixer] Initialized. Fixed', fixedFieldsCount, 'fields.');
}

function fixPasswordFields() {
  const inputs = document.querySelectorAll('input');
  
  inputs.forEach(input => {
    let fixed = false;
    
    // Check if this is likely a password field
    const isPasswordLike = checkIfPasswordField(input);
    
    if (isPasswordLike) {
      // Change type to password
      if (input.type === 'text') {
        input.type = 'password';
        fixed = true;
        console.log('[Password Manager Fixer] Changed type to password:', input);
      }
      
      // Change autocomplete to on
      if (input.getAttribute('autocomplete') === 'off') {
        input.setAttribute('autocomplete', 'on');
        fixed = true;
        console.log('[Password Manager Fixer] Changed autocomplete to on:', input);
      }
      
      // Also set autocomplete if it's not set
      if (!input.hasAttribute('autocomplete')) {
        input.setAttribute('autocomplete', 'current-password');
        fixed = true;
      }
      
      if (fixed) {
        fixedFieldsCount++;
      }
    }
  });
  
  // Send updated count to popup
  chrome.runtime.sendMessage({
    action: 'updateCount',
    count: fixedFieldsCount
  }).catch(() => {});
}

function checkIfPasswordField(input) {
  // Check various indicators that this might be a password field
  const name = (input.name || '').toLowerCase();
  const id = (input.id || '').toLowerCase();
  const className = (input.className || '').toLowerCase();
  const placeholder = (input.placeholder || '').toLowerCase();
  const ariaLabel = (input.getAttribute('aria-label') || '').toLowerCase();
  
  const passwordKeywords = [
    'password', 'passwd', 'pwd', 'pass',
    'secret', 'credential', 'login'
  ];
  
  // Check if any password-related keywords are in the field attributes
  const allText = name + ' ' + id + ' ' + className + ' ' + placeholder + ' ' + ariaLabel;
  const hasPasswordKeyword = passwordKeywords.some(keyword => allText.includes(keyword));
  
  // Also check if autocomplete is explicitly off (suspicious behavior)
  const hasAutocompleteOff = input.getAttribute('autocomplete') === 'off';
  
  return hasPasswordKeyword || (input.type === 'text' && hasAutocompleteOff);
}

function setupMutationObserver() {
  const observer = new MutationObserver(mutations => {
    if (!isEnabled) return;
    
    let shouldFix = false;
    
    mutations.forEach(mutation => {
      if (mutation.type === 'childList') {
        mutation.addedNodes.forEach(node => {
          if (node.nodeType === 1) { // Element node
            if (node.tagName === 'INPUT') {
              shouldFix = true;
            } else if (node.querySelectorAll) {
              const inputs = node.querySelectorAll('input');
              if (inputs.length > 0) {
                shouldFix = true;
              }
            }
          }
        });
      }
    });
    
    if (shouldFix) {
      fixPasswordFields();
    }
  });
  
  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
}

// Listen for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'manualFix') {
    fixPasswordFields();
    sendResponse({ count: fixedFieldsCount });
  } else if (request.action === 'getCount') {
    sendResponse({ count: fixedFieldsCount });
  } else if (request.action === 'toggleEnabled') {
    isEnabled = request.enabled;
    if (isEnabled) {
      fixPasswordFields();
    }
    sendResponse({ success: true });
  }
  return true;
});
