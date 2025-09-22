/* eslint-disable import-x/no-extraneous-dependencies */
import '@testing-library/jest-dom';
import 'whatwg-fetch';

if (typeof window !== 'undefined' && !window.matchMedia) {
  window.matchMedia = (query) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  });
}

if (typeof Element !== 'undefined' && !Element.prototype.getAnimations) {
  // Prevent Headless UI from installing its own warning-producing polyfill
  Element.prototype.getAnimations = () => [];
}
