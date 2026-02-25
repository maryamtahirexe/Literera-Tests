/// <reference types="cypress" />

describe('Visual Regression Testing - LiterEra', () => {
  
  before(() => {
    cy.task('log', '\nTesting Visual Regression (Screenshots)');
    cy.task('log', 'Screenshots saved to cypress/screenshots/');
  });

  context('Landing Pages Visual Tests', () => {
    
    it('TC1: Home page visual regression test', () => {
      cy.visit('/');
      
      // Wait for page to fully load
      cy.contains('LiterEra').should('be.visible');
      cy.wait(1000); // Wait for animations
      
      // Take full page screenshot
      cy.screenshot('01-home-page', {
        capture: 'fullPage',
        overwrite: true
      });
      
      cy.task('log', '✓ Home page screenshot captured');
    });

    it('TC2: Services page visual test', () => {
      cy.visit('/services');
      cy.wait(1000);
      
      cy.screenshot('02-services-page', {
        capture: 'fullPage',
        overwrite: true
      });
    });

    it('TC3: Contact page visual test', () => {
      cy.visit('/contact');
      
      // Wait for all elements to load
      cy.contains('Get in Touch').should('be.visible');
      cy.wait(1000);
      
      cy.screenshot('03-contact-page', {
        capture: 'fullPage',
        overwrite: true
      });
    });

    it('TC4: Team page visual test', () => {
      cy.visit('/team');
      cy.wait(1000);
      
      cy.screenshot('04-team-page', {
        capture: 'fullPage',
        overwrite: true
      });
    });
  });

  context('Authentication Pages Visual Tests', () => {
    
    it('TC5: Signin page visual test', () => {
      cy.visit('/signin');
      
      // Wait for form to render
      cy.get('form').should('be.visible');
      cy.wait(500);
      
      cy.screenshot('05-signin-page', {
        capture: 'viewport',
        overwrite: true
      });
    });

    it('TC6: Signup page visual test', () => {
      cy.visit('/signup');
      
      cy.contains('Sign up now').should('be.visible');
      cy.wait(500);
      
      cy.screenshot('06-signup-page', {
        capture: 'viewport',
        overwrite: true
      });
    });

    it('TC7: Forgot password page visual test', () => {
      cy.visit('/forgot');
      cy.wait(500);
      
      cy.screenshot('07-forgot-password-page', {
        capture: 'viewport',
        overwrite: true
      });
    });
  });

  context('Dashboard Visual Tests', () => {
    
    beforeEach(() => {
      // Login before dashboard tests
      cy.fixture('users').then((users) => {
        cy.intercept('POST', '**/user/request-login-otp', {
          statusCode: 200,
          body: users.loginResponse
        });
        cy.intercept('POST', '**/user/verify-login-otp', {
          statusCode: 200,
          body: users.verifyOTPResponse
        });
        cy.loginByAPI(users.validUser.email, users.validUser.password);
      });
    });

    it('TC8: Dashboard main page visual test', () => {
      cy.visit('/dashboard');
      
      // Wait for all cards to render
      cy.contains('Citation Handler').should('be.visible');
      cy.wait(1000);
      
      cy.screenshot('08-dashboard-page', {
        capture: 'fullPage',
        overwrite: true
      });
      
      cy.task('log', '✓ Dashboard screenshot captured');
    });

    it('TC9: Topic search page visual test', () => {
      cy.visit('/dashboard/topic');
      
      cy.get('input[placeholder*="Search"]').should('be.visible');
      cy.wait(1000);
      
      cy.screenshot('9-topic-search-page', {
        capture: 'fullPage',
        overwrite: true
      });
    });

    it('TC10: Citation handler page visual test', () => {
      cy.visit('/dashboard/citation');
      cy.wait(1000);
      
      cy.screenshot('10-citation-page', {
        capture: 'fullPage',
        overwrite: true
      });
    });

    it('TC11: Plagiarism checker page visual test', () => {
      cy.visit('/dashboard/plagiarism');
      cy.wait(1000);
      
      cy.screenshot('11-plagiarism-page', {
        capture: 'fullPage',
        overwrite: true
      });
    });
  });

  context('Component-Level Visual Tests', () => {
    
    it('TC12: Navbar visual test (desktop)', () => {
      cy.visit('/');
      
      // Only capture navbar
      cy.get('nav').screenshot('12-navbar-desktop', {
        overwrite: true
      });
    });

    it('TC13: Navbar visual test (mobile)', () => {
      cy.viewport('iphone-x');
      cy.visit('/');
      
      cy.get('nav').screenshot('13-navbar-mobile', {
        overwrite: true
      });
    });

    it('TC14: Footer visual test', () => {
      cy.visit('/');
      
      // Scroll to footer
      cy.get('footer').scrollIntoView();
      cy.wait(500);
      
      cy.get('footer').screenshot('14-footer', {
        overwrite: true
      });
    });
  });

  context('Responsive Visual Tests', () => {
    
    const viewports = [
      { name: 'mobile', width: 375, height: 667 },
      { name: 'tablet', width: 768, height: 1024 },
      { name: 'desktop', width: 1920, height: 1080 }
    ];

    viewports.forEach(viewport => {
      it(`TC15: Home page on ${viewport.name} (${viewport.width}x${viewport.height})`, () => {
        cy.viewport(viewport.width, viewport.height);
        cy.visit('/');
        cy.wait(1000);
        
        cy.screenshot(`15-home-${viewport.name}`, {
          capture: 'fullPage',
          overwrite: true
        });
        
        cy.task('log', `✓ ${viewport.name} viewport screenshot captured`);
      });
    });
  });

  context('Interactive State Visual Tests', () => {
    
    it('TC16: Contact form with validation errors', () => {
      cy.visit('/contact');
      
      // Trigger validation errors
      cy.get('button[type="submit"]').click();
      cy.wait(500);
      
      cy.screenshot('16-contact-form-errors', {
        capture: 'viewport',
        overwrite: true
      });
    });

    it('TC17: Signin form with error message', () => {
      cy.visit('/signin');
      
      // Mock error response
      cy.intercept('POST', '**/user/request-login-otp', {
        statusCode: 400,
        body: { message: 'User not found' }
      });

      cy.get('input[name="email"]').type('test@example.com');
      cy.get('input[name="password"]').type('Test@123');
      cy.get('button[type="submit"]').click();
      cy.wait(1000);
      
      cy.screenshot('17-signin-error-state', {
        capture: 'viewport',
        overwrite: true
      });
    });

    it('TC18: Dashboard card hover state', () => {
      cy.fixture('users').then((users) => {
        cy.intercept('POST', '**/user/request-login-otp', {
          statusCode: 200,
          body: users.loginResponse
        });
        cy.intercept('POST', '**/user/verify-login-otp', {
          statusCode: 200,
          body: users.verifyOTPResponse
        });
        cy.loginByAPI(users.validUser.email, users.validUser.password);
      });

      cy.visit('/dashboard');
      cy.wait(1000);
      
      // Hover over first card
      cy.contains('Citation Handler').trigger('mouseover');
      cy.wait(500);
      
      cy.screenshot('18-dashboard-card-hover', {
        capture: 'viewport',
        overwrite: true
      });
    });
  });

  context('Search Results Visual Tests', () => {
    
    it('TC19: Topic search with results', () => {
      cy.fixture('users').then((users) => {
        cy.intercept('POST', '**/user/request-login-otp', {
          statusCode: 200,
          body: users.loginResponse
        });
        cy.intercept('POST', '**/user/verify-login-otp', {
          statusCode: 200,
          body: users.verifyOTPResponse
        });
        cy.loginByAPI(users.validUser.email, users.validUser.password);
      });

      cy.fixture('papers').then((papers) => {
        cy.intercept('POST', '**/api/research/search', {
          statusCode: 200,
          body: papers.searchResponse
        });
      });

      cy.visit('/dashboard/topic');
      cy.get('input[placeholder*="Search"]').type('Machine Learning{enter}');
      cy.wait(2000); // Wait for results to render
      
      cy.screenshot('19-search-results', {
        capture: 'fullPage',
        overwrite: true
      });
    });

    it('TC20: Empty search results state', () => {
      cy.fixture('users').then((users) => {
        cy.intercept('POST', '**/user/request-login-otp', {
          statusCode: 200,
          body: users.loginResponse
        });
        cy.intercept('POST', '**/user/verify-login-otp', {
          statusCode: 200,
          body: users.verifyOTPResponse
        });
        cy.loginByAPI(users.validUser.email, users.validUser.password);
      });

      cy.fixture('papers').then((papers) => {
        cy.intercept('POST', '**/api/research/search', {
          statusCode: 200,
          body: papers.emptySearchResponse
        });
      });

      cy.visit('/dashboard/topic');
      cy.get('input[placeholder*="Search"]').type('Nonexistent Topic{enter}');
      cy.wait(1500);
      
      cy.screenshot('20-search-no-results', {
        capture: 'viewport',
        overwrite: true
      });
    });
  });

  after(() => {
    cy.task('log', 'Visual Regression tests completed');
    cy.task('log', 'Screenshots saved to: cypress/screenshots/05-visual-regression.cy.js/');
    cy.task('log', 'Compare screenshots manually or use image diff tools');
  });
});
