// Password Manager Fixer Content Script
let fixedFieldsCount = 0;
let isEnabled = true;


chrome.runtime.onConnect.addListener(port => {
  port.onMessage.addListener(msg => {
    // Handle message however you want
  });
});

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
  fixInputFields();
  
  // Set up mutation observer for dynamically added fields
  setupMutationObserver();
  
}

function toggle(checked, checkBox){
  if (checked != checkBox.checked){
    checkBox.click()
  }
}

/**
 * Fixes password fields by changing type to password and enabling autocomplete.
 * Also resets username-like fields and checkbox-like fields.
 * @returns {undefined}
 */
function fixInputFields() {
  const inputs = document.querySelectorAll('input');
  inputs.forEach(input => {
    let fixed = false;
    
    // Check if this is likely a password field
    const isPasswordLike = checkIfPasswordField(input);
    const isUsernameLike = checkIfUsernameField(input); 
    const isCheckboxLike = checkIfCheckboxField(input);
    if (isPasswordLike) {
      // Change type to password
      if (input.type === 'text') {
        input.type = 'password';
        fixed = true;
        console.log('[Password Manager Fixer] Changed type to password:', input);
      }
      
      // Change autocomplete to on
      if (input.getAttribute('autocomplete') !== null) {
        input.removeAttribute('autocomplete');
        fixed = true;
        console.log('[Password Manager Fixer] Changed autocomplete to on:', input);
      }
      
      
      if (fixed) {
        fixedFieldsCount++;
      }
    
      setTimeout(() => {
        input.focus()
      }, 100);
    }

    else if (isUsernameLike){
      setTimeout(() => {
        input.value = '';
        console.log('Emptying username-like field:', input);
      }, 200);
    }

    else if (isCheckboxLike){
      setTimeout(() => {
        toggle(false, input);
        console.log('Resetting checkbox-like field:', input);
      }, 50);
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
  const id = (input.id || '').toLowerCase();
  
  const passwordKeywords = [
    'password', 'passwd', 'pwd', 'pass',
  ];
  
  // Check if any password-related keywords are in the field attributes
  // Check that the input id starts with id_{passwordKeyword} to avoid false positives
  return passwordKeywords.some(keyword => id.startsWith('id_' + keyword));
}

function checkIfUsernameField(input){
  return input.id.includes('username');
}

function checkIfCheckboxField(input){
  // Check that the input.type is checkbox and the span next to the parent container of this checkbox has the text "Remember account"
  return input.type === 'checkbox' && input.parentElement && input.parentElement.parentElement && input.parentElement.parentElement.querySelectorAll("span").values().some(span => span.textContent.includes('Remember account'))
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
      fixInputFields();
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
    fixInputFields();
    sendResponse({ count: fixedFieldsCount });
  } else if (request.action === 'getCount') {
    sendResponse({ count: fixedFieldsCount });
  } else if (request.action === 'toggleEnabled') {
    isEnabled = request.enabled;
    if (isEnabled) {
      fixInputFields();
    }
    sendResponse({ success: true });
  }
  return true;
});
