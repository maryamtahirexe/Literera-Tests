/// <reference types="cypress" />

// ─── Auth helper ─────────────────────────────────────────────────────────────
// PrivateRoute reads: Cookies.get('token') || localStorage.getItem('token')
// The critical trick is `onBeforeLoad` – it sets localStorage BEFORE React mounts,
// so PrivateRoute sees the token on its very first render and does not redirect.
// Subsequent React-Router navigations within the same page session reuse the
// same window, so localStorage stays intact → no redirects to /signin.

const TOKEN = "dummy-test-token-12345";

const visitDashboard = (historyAlias = "getHistory") => {
  cy.visit("/dashboard", {
    onBeforeLoad(win) {
      win.localStorage.setItem("token", TOKEN);
    },
  });
  cy.setCookie("token", TOKEN);
  cy.wait(`@${historyAlias}`);
};

// ─── Tests ───────────────────────────────────────────────────────────────────

describe("Dashboard Page Tests", () => {
  beforeEach(() => {
    cy.intercept("GET", "/api/history", {
      statusCode: 200,
      body: [{ title: "History Item 1" }, { title: "History Item 2" }],
    }).as("getHistory");

    visitDashboard();
  });

  afterEach(() => {
    cy.clearCookies();
    cy.clearLocalStorage();
  });

  // ─── Layout & Brand ────────────────────────────────────────────────────────

  it("renders the LiterEra brand name in the sidebar", () => {
    cy.contains("LiterEra").should("be.visible");
  });

  it("renders the dashboard hero heading", () => {
    cy.get("h1").contains("LiterEra").should("be.visible");
  });

  it("renders the tagline", () => {
    cy.contains("Write better. Review faster. Cite flawlessly.").should("be.visible");
  });

  // ─── Dashboard Cards ───────────────────────────────────────────────────────

  it("renders all four feature cards", () => {
    ["Citation Handler", "Topic-Based Paper Search", "Plagiarism Checker", "Paper Summary Generator"].forEach(
      (title) => cy.get("main").contains(title).should("be.visible")
    );
  });

  // We scope clicks to <main> to avoid accidentally hitting the sidebar buttons
  it("navigates to Citation Handler when the card is clicked", () => {
    cy.get("main").contains("Citation Handler").click();
    cy.url().should("include", "/dashboard/citation");
  });

  it("navigates to Topic-Based Paper Search when the card is clicked", () => {
    cy.get("main").contains("Topic-Based Paper Search").click();
    cy.url().should("include", "/dashboard/topic");
  });

  it("navigates to Plagiarism Checker when the card is clicked", () => {
    cy.get("main").contains("Plagiarism Checker").click();
    cy.url().should("include", "/dashboard/plagiarism");
  });

  it("navigates to Paper Summary Generator when the card is clicked", () => {
    cy.get("main").contains("Paper Summary Generator").click();
    cy.url().should("include", "/dashboard/summary");
  });

  // ─── Profile Button ────────────────────────────────────────────────────────

  it("renders the profile icon button", () => {
    cy.get('button[title="Go to Profile"]').should("be.visible");
  });

  it("navigates to profile page when profile icon is clicked", () => {
    // localStorage is already set from onBeforeLoad in beforeEach and
    // persists through React-Router navigation in the same window session,
    // so PrivateRoute won't redirect when /dashboard/profile renders.
    cy.get('button[title="Go to Profile"]').click();
    cy.url().should("include", "/dashboard/profile");
  });

  // ─── Sidebar – desktop ────────────────────────────────────────────────────
  // aside.hidden = the desktop sidebar (hidden on mobile, flex on lg+)

  it("renders all sidebar navigation links on desktop", () => {
    ["Citation Handler", "Paper Summary Generator", "Plagiarism Checker", "Topic-Based Paper Search"].forEach(
      (label) => cy.get("aside.hidden").contains(label).should("be.visible")
    );
  });

  it("navigates via sidebar Citation Handler link", () => {
    cy.get("aside.hidden").contains("Citation Handler").click();
    cy.url().should("include", "/dashboard/citation");
  });

  it("navigates via sidebar Paper Summary Generator link", () => {
    cy.get("aside.hidden").contains("Paper Summary Generator").click();
    cy.url().should("include", "/dashboard/summary");
  });

  it("navigates via sidebar Plagiarism Checker link", () => {
    cy.get("aside.hidden").contains("Plagiarism Checker").click();
    cy.url().should("include", "/dashboard/plagiarism");
  });

  it("navigates via sidebar Topic-Based Paper Search link", () => {
    cy.get("aside.hidden").contains("Topic-Based Paper Search").click();
    cy.url().should("include", "/dashboard/topic");
  });

  // ─── Sidebar History ──────────────────────────────────────────────────────

  it("renders history items returned from the API", () => {
    cy.contains("History Item 1").should("be.visible");
    cy.contains("History Item 2").should("be.visible");
  });

  it("shows 'No history yet' when the API returns an empty array", () => {
    cy.intercept("GET", "/api/history", { statusCode: 200, body: [] }).as("emptyHistory");
    cy.visit("/dashboard", {
      onBeforeLoad(win) { win.localStorage.setItem("token", TOKEN); },
    });
    cy.setCookie("token", TOKEN);
    cy.wait("@emptyHistory");
    cy.contains("No history yet").should("be.visible");
  });

  it("shows 'No history yet' when the API fails", () => {
    cy.intercept("GET", "/api/history", { forceNetworkError: true }).as("failedHistory");
    cy.visit("/dashboard", {
      onBeforeLoad(win) { win.localStorage.setItem("token", TOKEN); },
    });
    cy.setCookie("token", TOKEN);
    cy.wait("@failedHistory");
    cy.contains("No history yet").should("be.visible");
  });

  // ─── Sidebar Logout ───────────────────────────────────────────────────────

  it("renders the Logout button", () => {
    cy.get("aside.hidden").contains("Logout").should("be.visible");
  });

  it("redirects to /signup after clicking Logout", () => {
    cy.get("aside.hidden").contains("Logout").click();
    cy.url().should("include", "/signup");
  });

  // ─── Protected Route ──────────────────────────────────────────────────────

  it("redirects unauthenticated users away from /dashboard", () => {
    cy.clearCookies();
    cy.clearLocalStorage();
    cy.visit("/dashboard"); // no onBeforeLoad token injection
    cy.url().should("not.include", "/dashboard");
  });

  // ─── Mobile Menu ──────────────────────────────────────────────────────────
  // aside.lg:hidden = the mobile sidebar (hidden on lg+, shown on small screens)

  it("shows the mobile menu toggle button on small screens", () => {
    cy.viewport("iphone-x");
    cy.intercept("GET", "/api/history", { statusCode: 200, body: [] }).as("mobileHistory");
    cy.visit("/dashboard", {
      onBeforeLoad(win) { win.localStorage.setItem("token", TOKEN); },
    });
    cy.setCookie("token", TOKEN);
    cy.wait("@mobileHistory");

    cy.get('button[aria-label="Toggle menu"]').should("be.visible");
  });

  it("opens the mobile sidebar and shows navigation links", () => {
    cy.viewport("iphone-x");
    cy.intercept("GET", "/api/history", { statusCode: 200, body: [] }).as("mobileHistory");
    cy.visit("/dashboard", {
      onBeforeLoad(win) { win.localStorage.setItem("token", TOKEN); },
    });
    cy.setCookie("token", TOKEN);
    cy.wait("@mobileHistory");

    // Before open: mobile aside has -translate-x-full
    cy.get("aside.lg\\:hidden").should("have.class", "-translate-x-full");

    cy.get('button[aria-label="Toggle menu"]').click();

    // After open: class removed, content visible
    cy.get("aside.lg\\:hidden").should("not.have.class", "-translate-x-full");
    cy.get("aside.lg\\:hidden").contains("Citation Handler").should("be.visible");
  });

  it("closes the mobile sidebar when the toggle is clicked again", () => {
    cy.viewport("iphone-x");
    cy.intercept("GET", "/api/history", { statusCode: 200, body: [] }).as("mobileHistory");
    cy.visit("/dashboard", {
      onBeforeLoad(win) { win.localStorage.setItem("token", TOKEN); },
    });
    cy.setCookie("token", TOKEN);
    cy.wait("@mobileHistory");

    // Open then close
    cy.get('button[aria-label="Toggle menu"]').click();
    cy.get("aside.lg\\:hidden").should("not.have.class", "-translate-x-full");

    cy.get('button[aria-label="Toggle menu"]').click();
    cy.get("aside.lg\\:hidden").should("have.class", "-translate-x-full");
  });
});