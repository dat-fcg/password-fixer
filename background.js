// Background Service Worker for Password Manager Fixer

// Log when extension is installed
chrome.runtime.onInstalled.addListener(() => {
  console.log('[Password Manager Fixer] Extension installed successfully');
  
  // Set default enabled state
  chrome.storage.sync.set({ enabled: true });
});

// Listen for messages from content script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'updateCount') {
    console.log('[Password Manager Fixer] Fixed', request.count, 'fields on', sender.tab?.url);
  }
  return true;
});


chrome.runtime.onConnect.addListener(port => {
  port.onMessage.addListener(msg => {
    // Handle message however you want
  });
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => sendResponse('pong'));
