import 'cypress-file-upload';

// Login command with OTP flow
Cypress.Commands.add('login', (email, password) => {
  cy.session([email, password], () => {
    cy.visit('/signin');
    
    // Enter credentials
    cy.get('input[name="email"]').type(email);
    cy.get('input[name="password"]').type(password);
    cy.get('button[type="submit"]').contains('Sign in').click();
    
    // Wait for OTP screen
    cy.contains('Enter OTP', { timeout: 10000 }).should('be.visible');
    
    // Enter OTP
    cy.get('input[name="otp"]').type(Cypress.env('testOTP'));
    cy.get('button[type="submit"]').contains('Verify OTP').click();
    
    // Wait for dashboard
    cy.url().should('include', '/dashboard');
    
    // Store token
    cy.window().then((win) => {
      const token = win.localStorage.getItem('token');
      expect(token).to.exist;
    });
  });
});

// Quick login with mocked API
Cypress.Commands.add('loginByAPI', (email, password) => {
  cy.fixture('users').then((users) => {
    const token = users.verifyOTPResponse.token;
    const user = users.verifyOTPResponse.user;
    
    // Set token in localStorage
    cy.window().then((win) => {
      win.localStorage.setItem('token', JSON.stringify({ token, user }));
    });
    
    // Set cookie
    cy.setCookie('token', token);
  });
});

// Logout command
Cypress.Commands.add('logout', () => {
  cy.visit('/dashboard');
  cy.get('button').contains('Logout').click();
  cy.url().should('include', '/signup');
  cy.window().then((win) => {
    expect(win.localStorage.getItem('token')).to.be.null;
    cy.clearCookies();
  });
});

// Fill signup form
Cypress.Commands.add('fillSignupForm', (user) => {
  cy.visit('/signup');
  cy.get('input[name="firstName"]').type(user.firstName);
  cy.get('input[name="lastName"]').type(user.lastName);
  cy.get('input[name="email"]').type(user.email);
  cy.get('input[name="password"]').type(user.password);
  cy.get('input[type="checkbox"]').check();
});

// Fill contact form
Cypress.Commands.add('fillContactForm', (contact) => {
  cy.visit('/contact');
  cy.get('input[name="name"]').type(contact.name);
  cy.get('input[name="email"]').type(contact.email);
  cy.get('textarea[name="message"]').type(contact.message);
  cy.get('button[type="submit"]').click();
});

// Navigate to dashboard tool
Cypress.Commands.add('navigateToTool', (toolName) => {
  cy.visit('/dashboard');
  cy.contains(toolName).click();
});

// Check if user is authenticated
Cypress.Commands.add('checkAuthentication', () => {
  cy.window().then((win) => {
    const token = win.localStorage.getItem('token');
    expect(token).to.exist;
  });
});

// Wait for API response
Cypress.Commands.add('waitForAPI', (alias) => {
  cy.wait(alias).its('response.statusCode').should('eq', 200);
});

// Visual regression test (simplified version)
Cypress.Commands.add('visualTest', (name) => {
  cy.screenshot(name, {
    capture: 'fullPage',
    overwrite: true
  });
});

// Check element visibility with scroll
Cypress.Commands.add('scrollToAndCheck', (selector) => {
  cy.get(selector).scrollIntoView().should('be.visible');
});

// Type with delay (for realistic user input)
Cypress.Commands.add('typeSlowly', { prevSubject: 'element' }, (subject, text, delay = 100) => {
  return cy.wrap(subject).type(text, { delay });
});

// Check navigation links
Cypress.Commands.add('checkNavigation', (linkText, expectedUrl) => {
  cy.contains(linkText).click();
  cy.url().should('include', expectedUrl);
  cy.go('back');
});

// Mock successful API response
Cypress.Commands.add('mockSuccessfulResponse', (method, url, fixture, alias) => {
  cy.intercept(method, url, {
    statusCode: 200,
    fixture: fixture
  }).as(alias);
});

// Mock error response
Cypress.Commands.add('mockErrorResponse', (method, url, statusCode, message, alias) => {
  cy.intercept(method, url, {
    statusCode: statusCode,
    body: { message: message }
  }).as(alias);
});

//login with token
Cypress.Commands.add('loginWithToken', () => {
  const token = Cypress.env('authToken');
  if (!token) {
    throw new Error('No auth token found! Use cy.login() first.');
  }

  cy.visit('/dashboard', {
    onBeforeLoad(win) {
      win.localStorage.setItem('token', JSON.stringify({ token }));
    },
  });

  cy.url({ timeout: 10000 }).should('include', '/dashboard');
});

//simple navigation
Cypress.Commands.add('navigateTo', (path) => {
  cy.visit(path);
  cy.url().should('include', path);
});