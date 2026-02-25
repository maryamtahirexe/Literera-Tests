/// <reference types="cypress" />

describe("Token Based Authentication (Simulated)", () => {

  // Simulate login by setting token directly
  Cypress.Commands.add("loginAsTestUser", () => {
    const tokenData = {
      token: "fake-jwt-token-for-testing",
      user: { email: "duaa.ehtisham69@gmail.com", id: "12345" },
    };

    cy.window().then((win) => {
      win.localStorage.setItem("token", JSON.stringify(tokenData));
    });
  });

  // Simulate logout
  Cypress.Commands.add("logoutAsTestUser", () => {
    cy.window().then((win) => {
      win.localStorage.removeItem("token");
    });
  });

  beforeEach(() => {
    cy.clearLocalStorage();
    cy.clearCookies();
  });

  // Token creation after login
  it("creates token after login", () => {
    cy.loginAsTestUser();

    cy.window().then((win) => {
      const data = JSON.parse(win.localStorage.getItem("token"));
      expect(data).to.have.property("token");
      expect(data).to.have.property("user");
      expect(data.user.email).to.equal("duaa.ehtisham69@gmail.com");
    });
  });

  // Token structure includes user info
  it("stores token with user info", () => {
    cy.loginAsTestUser();

    cy.window().then((win) => {
      const data = JSON.parse(win.localStorage.getItem("token"));
      expect(data.user).to.have.property("email");
      expect(data.user.email).to.equal("duaa.ehtisham69@gmail.com");
    });
  });

  // Protected route blocked without token
  it("blocks dashboard without token", () => {
    cy.visit("/dashboard", { failOnStatusCode: false });
    cy.location("pathname", { timeout: 10000 }).should("eq", "/");
  });

  // Protected route allowed with token
  it("allows dashboard with token", () => {
    cy.loginAsTestUser();
    cy.visit("/dashboard");
    cy.location("pathname", { timeout: 10000 }).should("include", "/dashboard");
  });

  // Token persists after page reload
  it("persists token after reload", () => {
    cy.loginAsTestUser();
    cy.visit("/dashboard");
    cy.reload();

    cy.window().then((win) => {
      const token = win.localStorage.getItem("token");
      expect(token).to.not.be.null;
      expect(() => JSON.parse(token)).to.not.throw();
    });

    cy.location("pathname", { timeout: 10000 }).should("include", "/dashboard");
  });

  // Logout clears token
  it("clears token on logout", () => {
    cy.loginAsTestUser();
    cy.logoutAsTestUser();

    cy.window().then((win) => {
      expect(win.localStorage.getItem("token")).to.be.null;
    });
  });

  // Dashboard blocked after logout
  it("blocks dashboard after logout", () => {
    cy.loginAsTestUser();
    cy.visit("/dashboard");

    cy.logoutAsTestUser();
    cy.visit("/dashboard", { failOnStatusCode: false });

    cy.location("pathname", { timeout: 10000 }).should("eq", "/");
  });

  // User stays logged in on refresh
  it("keeps user logged in on refresh", () => {
    cy.loginAsTestUser();
    cy.visit("/dashboard");
    cy.reload();

    cy.location("pathname", { timeout: 10000 }).should("include", "/dashboard");
    cy.window().then((win) => {
      expect(win.localStorage.getItem("token")).to.not.be.null;
    });
  });

  // Token is valid JSON object
  it("stores token as JSON object", () => {
    cy.loginAsTestUser();

    cy.window().then((win) => {
      const token = win.localStorage.getItem("token");
      expect(() => JSON.parse(token)).to.not.throw();

      const data = JSON.parse(token);
      expect(data).to.have.property("token");
      expect(data).to.have.property("user");
    });
  });

  // Manual token removal redirects user
  it("redirects after manual token removal", () => {
    cy.loginAsTestUser();
    cy.window().then((win) => win.localStorage.removeItem("token"));

    cy.visit("/dashboard", { failOnStatusCode: false });
    cy.location("pathname", { timeout: 10000 }).should("eq", "/");
  });

});
