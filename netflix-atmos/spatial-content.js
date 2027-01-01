// Isolated-world content script on all websites: injects spatial-capabilities.js
// into the page context at document_start so MediaCapabilities.decodingInfo reports
// spatialRendering support for virtual/third-party multichannel audio devices.
(() => {
  try {
    const s = document.createElement('script');
    s.src = browser.runtime.getURL('spatial-capabilities.js');
    s.async = false;
    s.onload = () => s.remove();
    s.onerror = () => s.remove();
    (document.head || document.documentElement).appendChild(s);
  } catch {
    // Ignore restricted pages
  }
})();
