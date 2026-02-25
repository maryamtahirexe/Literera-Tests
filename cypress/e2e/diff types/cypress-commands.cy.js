describe('Cypress Commands - Complete Demo', () => {

  before(() => {
    cy.log('🎬 BEFORE: Runs once before all tests');
  });

  beforeEach(() => {
    cy.log('▶️ BEFORE EACH: Runs before every test');
  });

  afterEach(() => {
    cy.log('⏸️ AFTER EACH: Runs after every test');
  });

  after(() => {
    cy.log('🎬 AFTER: Runs once after all tests complete');
  });

// TEST SUITE 1: HOME PAGE

describe('Home Page - Navigation & Content', () => {
  
  it('should visit home page and verify content', () => {
    cy.visit('/');
    cy.contains('LiterEra').should('be.visible');
    cy.url().should('include', 'localhost:3000');
    cy.log('Home page loaded successfully');
  });

  it('should use cy.get() to find elements', () => {
    cy.visit('/');
    cy.get('nav').should('exist');
    cy.get('footer').should('exist');
    cy.log('Elements found using cy.get()');
  });


  it('should use cy.within() to scope commands', () => {
    cy.visit('/');
    cy.get('nav').within(() => {
      cy.contains('Home').should('be.visible');
      cy.contains('Services').should('be.visible');
    });
    cy.log('cy.within() demonstrated');
  });

  it('should test responsive design with cy.viewport()', () => {
    cy.visit('/');
    cy.viewport(375, 667); cy.wait(500); cy.log('Mobile viewport: 375x667');
    cy.viewport(768, 1024); cy.wait(500); cy.log('Tablet viewport: 768x1024');
    cy.viewport(1280, 720); cy.wait(500); cy.log('Desktop viewport: 1280x720');
  });
});

  // TEST SUITE 2: SIGNUP PAGE
  
  describe('Signup Page - Form Interactions', () => {
    
    beforeEach(() => {
      cy.visit('/signup');
    });

    it('should fill form using cy.type()', () => {
      // cy.type() - Type into inputs
      cy.get('input[name="firstName"]').type('TestFirst');
      cy.get('input[name="lastName"]').type('TestLast');
      cy.get('input[name="email"]').type('test@example.com');
      cy.get('input[name="password"]').type('Test@1234');
      
      // Verify values
      cy.get('input[name="firstName"]').should('have.value', 'TestFirst');
      cy.get('input[name="email"]').should('have.value', 'test@example.com');
      
      cy.log('Form filled using cy.type()');
    });

    it('should use cy.clear() to clear inputs', () => {
      cy.get('input[name="firstName"]').type('WrongName');
      
      // cy.clear() - Clear input
      cy.get('input[name="firstName"]').clear();
      cy.get('input[name="firstName"]').should('have.value', '');
      
      // Type correct value
      cy.get('input[name="firstName"]').type('CorrectName');
      cy.get('input[name="firstName"]').should('have.value', 'CorrectName');
      
      cy.log('cy.clear() demonstrated');
    });

    it('should use cy.check() for checkbox', () => {
      // cy.check() - Check checkbox
      cy.get('input[type="checkbox"]#terms').check({ force: true });
      cy.get('input[type="checkbox"]#terms').should('be.checked');
      
      // cy.uncheck() - Uncheck
      cy.get('input[type="checkbox"]#terms').uncheck({ force: true });
      cy.get('input[type="checkbox"]#terms').should('not.be.checked');
      
      cy.log('cy.check() and cy.uncheck() demonstrated');
    });

    it('should test form validation', () => {
      // Submit empty form
      cy.get('button[type="submit"]').click();
      
      // cy.should() - Assertions
      cy.get('input[name="firstName"]').should('be.visible');
      cy.get('input[name="firstName"]').should('have.attr', 'name', 'firstName');
      
      cy.log('Form validation tested');
    });

    it('should test password visibility toggle', () => {
      cy.get('input[name="password"]').type('Secret@123');
      
      // Password should be hidden
      cy.get('input[name="password"]').should('have.attr', 'type', 'password');
      
      // Click show button
      cy.contains('button', /show/i).click();
      
      // Password should be visible
      cy.get('input[name="password"]').should('have.attr', 'type', 'text');
      
      cy.log('Password toggle tested');
    });
  });

  // TEST SUITE 3: SIGNIN PAGE
  
  describe('Signin Page - Assertions', () => {
    
    beforeEach(() => {
      cy.visit('/signin');
    });

    it('should verify page elements exist', () => {
      // Multiple assertions
      cy.get('input[name="email"]').should('be.visible');
      cy.get('input[name="email"]').should('be.enabled');
      cy.get('input[name="email"]').should('have.attr', 'type', 'email');
      
      cy.get('input[name="password"]').should('be.visible');
      cy.get('input[name="password"]').should('be.enabled');
      
      cy.get('button[type="submit"]').should('be.visible');
      
      cy.log('All page elements verified');
    });

    it('should test "Forgot Password" link', () => {
      cy.contains('a', /forgot/i).should('exist');
      cy.contains('a', /forgot/i).click();
      
      // Verify navigation
      cy.url().should('include', '/forgot');
      
      // Go back
      cy.go('back');
      cy.url().should('include', '/signin');
      
      cy.log('Forgot password link tested');
    });

    it('should test "Sign up" link', () => {
      cy.contains(/don't have an account/i).should('be.visible');
      cy.contains('a', /sign up/i).click();
      
      cy.url().should('include', '/signup');
      
      cy.log('Sign up link tested');
    });

    it('should use cy.wait() for explicit waits', () => {
      cy.get('input[name="email"]').type('test@example.com');
      
      // cy.wait() - Explicit wait
      cy.wait(1000);
      
      cy.get('input[name="password"]').type('Test@1234');
      cy.wait(500);
      
      cy.log('cy.wait() demonstrated');
    });
  });

  // TEST SUITE 4: CONTACT PAGE
  
  describe('Contact Page - Form Submission', () => {
    
    beforeEach(() => {
      cy.visit('/contact');
    });

    it('should fill and submit contact form', () => {
      // Fill form
      cy.get('input[name="name"]').type('Cypress Test User');
      cy.get('input[name="email"]').type('cypress@test.com');
      cy.get('textarea[name="message"]').type('This is a test message.');
      
      // Verify values
      cy.get('input[name="name"]').should('have.value', 'Cypress Test User');
      
      // Submit
      cy.get('button[type="submit"]').click();
      
      // Wait for success message
      cy.contains(/email sent successfully/i, { timeout: 10000 }).should('be.visible');
      
      cy.log('Contact form submitted successfully');
    });

    it('should verify contact information displayed', () => {
      cy.contains('literera2@gmail.com').should('be.visible');
      cy.contains('+92 3087999292').should('be.visible');
      cy.contains('Islamabad, Pakistan').should('be.visible');
      
      cy.log('Contact information verified');
    });

    it('should verify mailto and tel links exist', () => {
      cy.get('a[href="mailto:literera2@gmail.com"]').should('exist');
      cy.get('a[href="tel:+923087999292"]').should('exist');
      
      cy.log('Contact links verified');
    });
  });

  // TEST SUITE 5: SERVICES PAGE
  
  describe('Services Page', () => {
    
    it('should navigate to services page', () => {
      cy.visit('/services');
      
      cy.url().should('include', '/services');
      cy.contains('Services').should('be.visible');
      
      cy.log('Services page loaded');
    });
  });

  // TEST SUITE 6: Advanced Commands
  
  describe('Advanced Cypress Commands', () => {
    
    it('should use cy.reload() to refresh page', () => {
      cy.visit('/');
      cy.contains('LiterEra').should('be.visible');
      
      // cy.reload()
      cy.reload();
      
      // Content still visible
      cy.contains('LiterEra').should('be.visible');
      
      cy.log('cy.reload() demonstrated');
    });

    it('should use cy.scrollTo()', () => {
      cy.visit('/');
      
      // Scroll to bottom
      cy.scrollTo('bottom');
      cy.wait(500);
      
      // Verify footer visible
      cy.get('footer').should('be.visible');
      
      // Scroll to top
      cy.scrollTo('top');
      cy.wait(500);
      
      cy.log('cy.scrollTo() demonstrated');
    });

    it('should use .then() for custom logic', () => {
      cy.visit('/');
      
      // cy.then() - Access element
      cy.get('nav').then(($nav) => {
        const navText = $nav.text();
        expect(navText).to.include('Home');
        cy.log('Nav text contains: Home');
      });
    });

    it('should use cy.wrap()', () => {
      const testData = { name: 'LiterEra', type: 'Research Tool' };
      
      // cy.wrap() - Wrap object
      cy.wrap(testData).should('have.property', 'name', 'LiterEra');
      cy.wrap(testData).its('type').should('eq', 'Research Tool');
      
      cy.log('cy.wrap() demonstrated');
    });

    it('should chain multiple commands', () => {
      cy.visit('/signup');
      
      // Command chaining
      cy.get('input[name="firstName"]')
        .type('Chain')
        .should('have.value', 'Chain')
        .clear()
        .type('Test')
        .should('have.value', 'Test');
      
      cy.log('Command chaining demonstrated');
    });
  });

  
  it('SUMMARY: All Cypress commands demonstrated', () => {
    cy.log('describe, it, before, beforeEach, after, afterEach');
    cy.log('cy.visit, cy.url');
    cy.log('cy.get, cy.contains, cy.within');
    cy.log('cy.click, cy.type, cy.clear');
    cy.log('cy.check, cy.uncheck');
    cy.log('cy.should, expect');
    cy.log('cy.wait');
    cy.log('cy.viewport, cy.reload, cy.go, cy.scrollTo');
    cy.log('cy.wrap, cy.then');
    cy.log('Command chaining');
  });
});