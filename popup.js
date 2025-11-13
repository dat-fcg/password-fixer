document.addEventListener('DOMContentLoaded', function() {
  const toggleEnabled = document.getElementById('toggleEnabled');
  const manualFixBtn = document.getElementById('manualFix');
  const statusElement = document.getElementById('status');
  const countElement = document.getElementById('count');
  const feedbackElement = document.getElementById('feedback');
  
  // Load current state
  chrome.storage.sync.get(['enabled'], function(result) {
    const isEnabled = result.enabled !== false;
    toggleEnabled.checked = isEnabled;
    updateStatus(isEnabled);
  });
  
  // Get current count
  chrome.tabs.query({ active: true, currentWindow: true }, function(tabs) {
    if (tabs[0]) {
      chrome.tabs.sendMessage(tabs[0].id, { action: 'getCount' }, function(response) {
        if (response && response.count !== undefined) {
          countElement.textContent = response.count;
        }
      });
    }
  });
  
  // Toggle enabled state
  toggleEnabled.addEventListener('change', function() {
    const enabled = toggleEnabled.checked;
    chrome.storage.sync.set({ enabled: enabled });
    updateStatus(enabled);
    
    // Send message to content script
    chrome.tabs.query({ active: true, currentWindow: true }, function(tabs) {
      if (tabs[0]) {
        chrome.tabs.sendMessage(tabs[0].id, { 
          action: 'toggleEnabled', 
          enabled: enabled 
        });
      }
    });
    
    showFeedback(enabled ? 'Extension enabled' : 'Extension disabled');
  });
  
  // Manual fix button
  manualFixBtn.addEventListener('click', function() {
    manualFixBtn.disabled = true;
    manualFixBtn.textContent = 'Fixing...';
    
    chrome.tabs.query({ active: true, currentWindow: true }, function(tabs) {
      if (tabs[0]) {
        chrome.tabs.sendMessage(tabs[0].id, { action: 'manualFix' }, function(response) {
          if (response && response.count !== undefined) {
            countElement.textContent = response.count;
            showFeedback('Fixed ' + response.count + ' fields');
          } else {
            showFeedback('Extension may not be active on this page');
          }
          
          manualFixBtn.disabled = false;
          manualFixBtn.textContent = 'Fix Fields Now';
        });
      }
    });
  });
  
  function updateStatus(enabled) {
    statusElement.textContent = enabled ? 'Active' : 'Disabled';
    statusElement.style.color = enabled ? '#21808D' : '#A7A9A9';
  }
  
  function showFeedback(message) {
    feedbackElement.textContent = message;
    feedbackElement.style.display = 'block';
    
    setTimeout(function() {
      feedbackElement.style.display = 'none';
    }, 10000);
  }
});
