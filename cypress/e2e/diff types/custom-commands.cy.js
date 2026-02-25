describe('Basic Website Smoke Tests', () => {

  beforeEach(() => {
    cy.visit('/');
  });

  it('should load the home page', () => {
    cy.url().should('not.be.empty');
    cy.get('body').should('be.visible');
  });

  it('should display navbar', () => {
    cy.get('nav').should('be.visible');
  });

  it('should navigate to signup page', () => {
    cy.contains(/sign up|register/i).click();
    cy.url().should('include', '/signup');
  });

  it('should navigate to login page', () => {
    cy.contains(/sign in|login/i).click();
    cy.url().should('include', '/signin');
  });

  it('should show signup form fields', () => {
    cy.visit('/signup');
    cy.get('input').should('have.length.at.least', 2);
    cy.get('button').should('exist');
  });

  it('should show login form fields', () => {
    cy.visit('/signin');
    cy.get('input[name="email"]').should('exist');
    cy.get('input[name="password"]').should('exist');
    cy.get('button[type="submit"]').should('exist');
  });

  it('should open contact page', () => {
    cy.visit('/contact');
    cy.contains(/contact/i).should('be.visible');
  });

  it('should display footer', () => {
    cy.get('footer').should('exist');
  });

});
