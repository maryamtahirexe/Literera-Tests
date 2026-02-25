const { defineConfig } = require("cypress");
const fs = require("fs");
const csv = require("csv-parser");

module.exports = defineConfig({
  e2e: {
    baseUrl: "http://localhost:3000",
    
    // Video and screenshot settings
    video: false,
    screenshotOnRunFailure: true,
    
    // Viewport settings
    viewportWidth: 1280,
    viewportHeight: 720,
    
    // Timeouts
    defaultCommandTimeout: 10000,
    requestTimeout: 15000,
    responseTimeout: 15000,
    
    // Environment variables
    env: {
      apiUrl: "http://localhost:5000",
      baseUrl: "http://localhost:3000",
      googleClientId: "480413540116-7vuq9s3bc22bkj1p9rd5nfe54o3iiv79.apps.googleusercontent.com",
      testEmail: "test@literera.com",
      testPassword: "Test@1234",
      testOTP: "123456"
    },
    
    setupNodeEvents(on, config) {
      // Task for logging (optional)
      on('task', {
        log(message) {
          console.log(message);
          return null;
        },
        parseCSV(filePath) {
          const file = fs.readFileSync(filePath, 'utf8');

          const lines = file.trim().split('\n');
          const headers = lines[0].split(',');

          const data = lines.slice(1).map(line => {
            const values = line.split(',');
            const obj = {};
            headers.forEach((header, index) => {
              obj[header.trim()] = values[index].trim();
            });
            return obj;
          });

          return data;
        }
      });
      return config;
    },
    
    // Spec pattern
    specPattern: "cypress/e2e/**/*.cy.{js,jsx,ts,tsx}",
    
    // Support file
    supportFile: "cypress/support/e2e.js"
  },
});