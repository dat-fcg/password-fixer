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
    if (isPasswordLike) {
      // Change type to password
      if (input.type === 'text') {
        input.type = 'password';
        fixed = true;
        console.log('[Password Manager Fixer] Changed type to password:', input);
      }
      
      // Remove autocomplete attribute if present
      if (input.getAttribute('autocomplete') !== null) {
        input.removeAttribute('autocomplete');
        fixed = true;
        console.log('[Password Manager Fixer] Remove autocomplete:', input);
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

  });
  
  // Send updated count to popup
  chrome.runtime.sendMessage({
    action: 'updateCount',
    count: fixedFieldsCount
  }).catch(() => {});
}

function checkIfPasswordField(input) {
  // Check type of input is password and placeholder is "Enter password" or "Nhập mật khẩu"
  const inputType = input.type.toLowerCase();
  const placeHolder = input.placeholder.toLowerCase();
  return inputType === 'password' && (placeHolder.includes('enter password') || placeHolder.includes('nhập mật khẩu'));
}

function checkIfUsernameField(input){
  // Check type of input is text and placeholder is "Enter username" or "Nhập tên đăng nhập"
  const inputType = input.type.toLowerCase();
  const placeHolder = input.placeholder.toLowerCase();
  return inputType === 'text' && (placeHolder.includes('login name') || placeHolder.includes('tên đăng nhập'));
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
