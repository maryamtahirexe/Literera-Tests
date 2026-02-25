import './commands';

// Handle uncaught exceptions
Cypress.on('uncaught:exception', (err, runnable) => {
  // Return false to prevent Cypress from failing the test
  if (err.message.includes('ResizeObserver loop')) {
    return false;
  }
  if (err.message.includes('Script error')) {
    return false;
  }
  return true;
});