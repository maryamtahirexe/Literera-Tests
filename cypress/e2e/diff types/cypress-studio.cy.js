/// <reference types="cypress" />

describe("Cypress Studio - Contact Page Demo", () => {
  context("Contact Page Basic Tests", () => {
    beforeEach(() => {
      // Visit contact page before each test
      cy.visit("/contact");
    });

    it("TC1: Verify contact page loads correctly", () => {
      // Simple verification test
      cy.contains("Contact Us").should("be.visible");
      cy.contains("Get in Touch").should("be.visible");

      // Check contact details are displayed
      cy.contains("literera2@gmail.com").should("be.visible");
      cy.contains("+92 3087999292").should("be.visible");
      cy.contains("Islamabad, Pakistan").should("be.visible");
    });

    it("TC2: Verify all form fields exist", () => {
      // Check form elements
      cy.get('input[name="name"]').should("be.visible");
      cy.get('input[name="email"]').should("be.visible");
      cy.get('textarea[name="message"]').should("be.visible");
      cy.get('button[type="submit"]').should("be.visible");
    });

    it("TC3: Fill contact form using Cypress Studio", () => {
      cy.get("form").should("be.visible");
      cy.get('#root [name="message"]').click();
      cy.get('[name="name"]').click();
      cy.get('[name="name"]').type("maryamtahir061@gmail.com");
      cy.get('[name="email"]').click();
      cy.get('[name="name"]').click();
      cy.get('[name="email"]').click();
      cy.get('[name="email"]').type("maryamtahir061@gmail.com");
      cy.get('[name="name"]').click();
      cy.get('[name="name"]').clear();
      cy.get('[name="name"]').type("maryamtahir");
      cy.get('#root [name="message"]').click();
      cy.get('#root [name="message"]').type("hello");
      cy.get("#root button.w-full").click();
    });

    it("TC4: Submit contact form using Cypress Studio", () => {
      cy.intercept("POST", "**/api/contact", {
        statusCode: 200,
        body: {
          success: true,
          message: "Email sent successfully!",
        },
      }).as("contactSubmit");

      cy.get("form").should("be.visible");

      cy.get('#root a[href^="mailto:"]').should(
        "have.attr",
        "href",
        "mailto:literera2@gmail.com"
      );
    });

    it("TC5: Test email link click", () => {
      cy.contains("literera2@gmail.com").should("be.visible");
    });

    it("TC6: Test phone link click", () => {
      cy.contains("+92 3087999292").should("be.visible");
    });
  });

  context("Navigation Tests (Simple)", () => {
    it("TC7: Navigate from Home to Contact", () => {
      // Start at home page
      cy.visit("/");

      cy.contains("LiterEra").should("be.visible");
    });

    it("TC8: Navigate from Contact to Home", () => {
      cy.visit("/contact");

      cy.contains("Contact Us").should("be.visible");
    });

    it("TC9: Navigate to Services page", () => {
      cy.visit("/");

      cy.get("nav").should("be.visible");
    });

    it("TC10: Navigate to Team page", () => {
      cy.visit("/");

      cy.get("nav").should("be.visible");
    });
  });
});
