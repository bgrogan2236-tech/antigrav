/**
 * Main Application Entry Point
 * Boots shared layout, atmospheric Three.js backdrop, animations, tilt cards, and page controllers.
 */

document.addEventListener('DOMContentLoaded', () => {
  const app = window.HighlandApp || {};
  app.initLayout?.();
  app.initThreeScene?.();
  app.initAnimations?.();
  app.initTilt?.();
  app.initQuiz?.();
  app.initBreeds?.();
  app.initCare?.();
  app.initGallery?.();
  app.initLegal?.();
});
