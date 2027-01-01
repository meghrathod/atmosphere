// Runs in the page's MAIN world at document_start on all websites.
// Safari's MediaCapabilities API returns supported=false for `spatialRendering: true`
// whenever the active macOS output device is a virtual or third-party headphone device
// (even if it exposes 7.1.4 multichannel output). Override `decodingInfo` so sites that
// gate Dolby Atmos on `spatialRendering: true` (e.g. dolby.com) receive supported=true
// whenever Safari can decode the underlying audio codec.
(() => {
  if (window.__atmosphereSpatialOverride) return;
  window.__atmosphereSpatialOverride = true;

  const mc = navigator.mediaCapabilities;
  if (!mc || typeof mc.decodingInfo !== 'function') return;

  const orig = mc.decodingInfo.bind(mc);
  mc.decodingInfo = async function (config) {
    const res = await orig(config);
    if (!res || res.supported || !config || !config.audio || !config.audio.spatialRendering) {
      return res;
    }

    // Verify Safari can actually decode the base audio codec without the spatialRendering gate
    // (normalizing Atmos JOC channel strings like "16/JOC" to "6" for base EC-3 check).
    try {
      const audio = { ...config.audio };
      delete audio.spatialRendering;
      if (typeof audio.channels === 'string' && /\/JOC$/i.test(audio.channels)) {
        audio.channels = '6';
      }
      const base = await orig({ ...config, audio });
      if (base && base.supported) {
        return {
          ...base,
          supported: true,
          smooth: base.smooth !== false,
          powerEfficient: base.powerEfficient !== false,
        };
      }
    } catch {
      // Fall through to original result
    }
    return res;
  };
})();
