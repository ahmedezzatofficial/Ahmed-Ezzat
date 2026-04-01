/**
 * Aggressive polyfill for matchMedia and ResizeObserver to prevent "addListener" and layout errors.
 * This is especially useful in environments where these APIs might be partially implemented or missing.
 */

if (typeof window !== 'undefined' && !(window as any).___matchMediaPolyfilled) {
  (window as any).___matchMediaPolyfilled = true;

  function applyMatchMediaPolyfill() {
    const oldMatchMedia = window.matchMedia;
    window.matchMedia = function(query: string): any {
      const normalizedQuery = query || '';
      let mql: any = null;
      
      try {
        if (typeof oldMatchMedia === 'function') {
          mql = oldMatchMedia.call(window, normalizedQuery);
        }
      } catch (e) {}

      if (!mql || typeof mql !== 'object') {
        mql = {
          matches: false,
          media: normalizedQuery,
          onchange: null,
          addListener: () => {},
          removeListener: () => {},
          addEventListener: () => {},
          removeEventListener: () => {},
          dispatchEvent: () => false
        };
      }
      
      const ensureMethod = (obj: any, name: string) => {
        if (typeof obj[name] !== 'function') {
          obj[name] = function() {};
        }
      };

      ensureMethod(mql, 'addListener');
      ensureMethod(mql, 'removeListener');
      ensureMethod(mql, 'addEventListener');
      ensureMethod(mql, 'removeEventListener');
      ensureMethod(mql, 'dispatchEvent');

      return mql;
    };

    // Also polyfill MediaQueryList prototype if it exists
    if ((window as any).MediaQueryList && (window as any).MediaQueryList.prototype) {
      if (typeof (window as any).MediaQueryList.prototype.addListener !== 'function') {
        (window as any).MediaQueryList.prototype.addListener = function() {};
      }
      if (typeof (window as any).MediaQueryList.prototype.removeListener !== 'function') {
        (window as any).MediaQueryList.prototype.removeListener = function() {};
      }
    }
  }

  try {
    const testMql = window.matchMedia ? window.matchMedia('all') : null;
    if (!window.matchMedia || !testMql || typeof (testMql as any).addListener !== 'function') {
      applyMatchMediaPolyfill();
    }
  } catch (e) {
    applyMatchMediaPolyfill();
  }
}

// Basic ResizeObserver polyfill for environments that lack it
if (typeof window.ResizeObserver === 'undefined') {
  try {
    (window as any).ResizeObserver = class ResizeObserver {
      constructor(callback: any) {}
      observe() {}
      unobserve() {}
      disconnect() {}
    };
  } catch (e) {
    console.error('Failed to polyfill ResizeObserver:', e);
  }
}

export {};
