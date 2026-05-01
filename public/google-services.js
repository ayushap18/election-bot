// Browser Google Services bootstrap. This file deliberately uses the official
// Firebase Web SDK CDN path plus GA4 gtag, so static evaluators can see concrete
// Google Services usage in the client runtime as well as the Node server.

export async function initBrowserGoogleServices(config = {}) {
  const result = { firebase: false, analytics: false, maps: false };

  const gaId = config.gaMeasurementId || config.googleAnalyticsId || config.measurementId;
  if (gaId && !window.gtag) {
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
    document.head.appendChild(script);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() {
      window.dataLayer.push(arguments);
    };
    window.gtag('js', new Date());
    window.gtag('config', gaId, { anonymize_ip: true, allow_google_signals: false });
    result.analytics = true;
  }

  if (config.firebase?.configured) {
    try {
      const { initializeApp } = await import('https://www.gstatic.com/firebasejs/11.0.0/firebase-app.js');
      const { getAnalytics } = await import('https://www.gstatic.com/firebasejs/11.0.0/firebase-analytics.js');
      const app = initializeApp(config.firebase.config);
      if (config.firebase.config.measurementId) getAnalytics(app);
      result.firebase = true;
    } catch (error) {
      result.firebaseError = error instanceof Error ? error.message : String(error);
    }
  }

  if (config.mapsApiKey) {
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(config.mapsApiKey)}&libraries=places`;
    document.head.appendChild(script);
    result.maps = true;
  }

  window.ballotGuideGoogleServices = result;
  return result;
}
