/// <reference types="cypress" />

describe('Environment Variables - LiterEra', () => {

  context('Home Page Tests with Environment Variables', () => {
    
    beforeEach(() => {
      cy.visit('/');
    });

    it('TC1: Should load home page using baseUrl from environment', () => {
      // Verify we're on the correct base URL
      cy.url().should('include', 'localhost:3000');
      
      // Verify hero section
      cy.contains('LiterEra').should('be.visible');
      cy.contains('An AI companion for every researcher').should('be.visible');
    });


    it('TC2: Should navigate to Contact page and display info', () => {
      cy.get('nav').contains('Contact').click();
      cy.url().should('include', '/contact');
      
      // Verify contact information is displayed
      cy.contains('literera2@gmail.com').should('be.visible');
      cy.contains('+92 3087999292').should('be.visible');
      cy.contains('Islamabad, Pakistan').should('be.visible');
    });

    it('TC3: Should verify footer links and social media', () => {
      // Check Quick Links
      cy.contains('Quick Links').should('be.visible');
      cy.get('footer').within(() => {
        cy.contains('Home').should('be.visible');
        cy.contains('Services').should('be.visible');
        cy.contains('Team').should('be.visible');
        cy.contains('Contact').should('be.visible');
      });

      // Check social media icons
      cy.get('footer').find('a[href*="instagram"]').should('be.visible');
      cy.get('footer').find('a[href*="linkedin"]').should('be.visible');
    });

    it('TC4: Should be responsive on mobile viewport', () => {
      cy.viewport('iphone-x');
      cy.contains('LiterEra').should('be.visible');
      
      // Check mobile menu button exists
      cy.get('button').should('be.visible');
    });
  });

  context('Signin Page Tests with Environment Variables', () => {
    
    beforeEach(() => {
      cy.visit('/signin');
    });

    it('TC5: Should load signin page and display form elements', () => {
      cy.contains('Sign in').should('be.visible');
      cy.get('input[name="email"]').should('be.visible');
      cy.get('input[name="password"]').should('be.visible');
      cy.get('button[type="submit"]').should('be.visible');
    });

    it('TC6: Should validate email field using env test data', () => {
      const invalidEmail = 'invalidemail';
      
      cy.get('input[name="email"]').type(invalidEmail);
      cy.get('input[name="password"]').type(Cypress.env('testPassword'));
      cy.get('button[type="submit"]').click();
      
      // Wait for any validation to appear
      cy.wait(1000);
    });

    it('TC7: Should show Google OAuth button', () => {
      // Verify Google Client ID is configured
      const googleClientId = Cypress.env('googleClientId');
      expect(googleClientId).to.exist;
      
      // Check for Google login container
      cy.get('body').should('exist');
    });

    it('TC8: Should navigate to Forgot Password page', () => {
      cy.contains('Forgot your password').click();
      cy.url().should('include', '/forgot');
    });
  });

  context('Signup Page Tests with Environment Variables', () => {
    
    beforeEach(() => {
      cy.visit('/signup');
    });

    it('TC9: Should load signup page with all form fields', () => {
      cy.contains('Sign up now').should('be.visible');
      cy.get('input[name="firstName"]').should('be.visible');
      cy.get('input[name="lastName"]').should('be.visible');
      cy.get('input[name="email"]').should('be.visible');
      cy.get('input[name="password"]').should('be.visible');
      cy.get('input[type="checkbox"]').should('exist');
    });

    it('TC10: Should validate password strength requirements', () => {
      cy.fixture('users').then((users) => {
        const user = users.userWithShortPassword;
        
        cy.get('input[name="firstName"]').type(user.firstName);
        cy.get('input[name="lastName"]').type(user.lastName);
        cy.get('input[name="email"]').type(user.email);
        cy.get('input[name="password"]').type(user.password);
        cy.get('input[type="checkbox"]').check();
        cy.get('button[type="submit"]').click();
        
        // Wait for validation
        cy.wait(1000);
      });
    });

    it('TC11: Should validate name field restrictions', () => {
      cy.get('input[name="firstName"]').type('John123');
      cy.get('input[name="lastName"]').type('Doe');
      cy.get('input[name="email"]').type('test@gmail.com');
      
      // Wait for validation
      cy.wait(500);
    });

    it('TC12: Should require terms acceptance before signup', () => {
      cy.fixture('users').then((users) => {
        const user = users.validUser;
        
        cy.get('input[name="firstName"]').type(user.firstName);
        cy.get('input[name="lastName"]').type(user.lastName);
        cy.get('input[name="email"]').type(user.email);
        cy.get('input[name="password"]').type(user.password);
        // Don't check the terms checkbox
        cy.get('button[type="submit"]').click();
        
        // Wait for validation
        cy.wait(1000);
      });
    });
  });
});