/// <reference types="cypress" />

// ─── PROFILE PAGE TESTS ───────────────────────────────────────────────────────
// Route: /dashboard/profile (protected by PrivateRoute)
// The Profile component:
//  1. Reads user from Redux (rehydrated from localStorage via loadUserFromStorage)
//  2. Calls GET /user/:id to fetch full profile
//  3. If no user after loading → redirects to /signin

const TOKEN = "dummy-test-token-12345";

const mockUser = {
  _id: "user123",
  firstName: "John",
  lastName: "Doe",
  email: "john.doe@example.com",
  displayPicture: null,
};

const mockUserWithPicture = {
  ...mockUser,
  displayPicture: "https://example.com/avatar.jpg",
};

// ─── Visit Helper ─────────────────────────────────────────────────────────────
// Injects auth token + user into localStorage before React mounts so that:
//  - PrivateRoute sees a token and allows access
//  - loadUserFromStorage rehydrates Redux with the user object
//  - Profile's init() finds userId from parsed localStorage and calls getUserProfile

const visitProfile = (user = mockUser, stubProfile = true) => {
  // Stub sidebar history call
  cy.intercept("GET", "/api/history", { statusCode: 200, body: [] }).as("history");

  if (stubProfile) {
    cy.intercept("GET", `**/user/${user._id}**`, {
      statusCode: 200,
      body: user,
    }).as("getProfile");
  }

  cy.visit("/dashboard/profile", {
    onBeforeLoad(win) {
      win.localStorage.setItem(
        "token",
        JSON.stringify({ user, token: TOKEN })
      );
    },
  });
  cy.setCookie("token", TOKEN);

  if (stubProfile) {
    cy.wait("@getProfile");
  }
};

// ─── TESTS ────────────────────────────────────────────────────────────────────

describe("Profile Page Tests", () => {
  afterEach(() => {
    cy.clearCookies();
    cy.clearLocalStorage();
  });

  // ─── Auth Guard ──────────────────────────────────────────────────────────────

  it("redirects to home when no token is present", () => {
    cy.visit("/dashboard/profile");
    cy.url().should("not.include", "/dashboard/profile");
  });

  // ─── Layout & Rendering ──────────────────────────────────────────────────────

  it("renders the My Profile heading", () => {
    visitProfile();
    cy.get("h1").contains("My Profile").should("be.visible");
  });

  it("renders the LiterEra logo in the header", () => {
    visitProfile();
    cy.get("img[alt='Logo']").should("exist");
  });

  it("renders the Welcome message with user first name", () => {
    visitProfile();
    cy.get("h2").contains("Welcome, John!").should("be.visible");
  });

  it("renders 'Welcome, User!' when firstName is empty", () => {
    const userNoName = { ...mockUser, firstName: "", lastName: "" };
    visitProfile(userNoName);
    cy.get("h2").contains("Welcome, User!").should("be.visible");
  });

  it("renders the profile picture (fallback logo when no displayPicture)", () => {
    visitProfile();
    cy.get("img[alt='Profile']").should("exist");
  });

  it("renders the profile picture from URL when displayPicture is set", () => {
    visitProfile(mockUserWithPicture);
    cy.get("img[alt='Profile']")
      .should("have.attr", "src", "https://example.com/avatar.jpg");
  });

  it("renders the Upload Photo button", () => {
    visitProfile();
    cy.contains("Upload Photo").should("be.visible");
  });

  it("renders Remove Photo button only when user has a displayPicture", () => {
    // Without picture — should NOT appear
    visitProfile();
    cy.contains("Remove Photo").should("not.exist");
  });

  it("renders Remove Photo button when user has a displayPicture", () => {
    visitProfile(mockUserWithPicture);
    cy.contains("Remove Photo").should("be.visible");
  });

  it("renders the Edit Profile button", () => {
    visitProfile();
    cy.contains("Edit Profile").should("be.visible");
  });

  it("renders the First Name input field", () => {
    visitProfile();
    cy.get('input[name="firstName"]').should("exist");
  });

  it("renders the Last Name input field", () => {
    visitProfile();
    cy.get('input[name="lastName"]').should("exist");
  });

  it("renders the Email input field", () => {
    visitProfile();
    cy.get('input[name="email"]').should("exist");
  });

  it("renders the Delete Account button", () => {
    visitProfile();
    // The delete section is below the fold inside an overflow:hidden parent.
    // Scroll it into view first, then assert visibility.
    cy.contains("Delete Account")
      .scrollIntoView()
      .should("be.visible");
  });

  it("renders the delete account warning message", () => {
    visitProfile();
    cy.contains("Once you delete your account, there is no going back")
      .scrollIntoView()
      .should("be.visible");
  });

  // ─── Form Pre-population ──────────────────────────────────────────────────────

  it("pre-populates First Name field with user data", () => {
    visitProfile();
    cy.get('input[name="firstName"]').should("have.value", "John");
  });

  it("pre-populates Last Name field with user data", () => {
    visitProfile();
    cy.get('input[name="lastName"]').should("have.value", "Doe");
  });

  it("pre-populates Email field with user data", () => {
    visitProfile();
    cy.get('input[name="email"]').should("have.value", "john.doe@example.com");
  });

  it("displays full name in the profile card", () => {
    visitProfile();
    cy.contains("John Doe").should("be.visible");
  });

  it("displays email below the full name in the profile card", () => {
    visitProfile();
    cy.contains("john.doe@example.com").should("be.visible");
  });

  // ─── Disabled Fields (View Mode) ─────────────────────────────────────────────

  it("First Name field is disabled when not in edit mode", () => {
    visitProfile();
    cy.get('input[name="firstName"]').should("be.disabled");
  });

  it("Last Name field is disabled when not in edit mode", () => {
    visitProfile();
    cy.get('input[name="lastName"]').should("be.disabled");
  });

  it("Email field is always disabled", () => {
    visitProfile();
    cy.get('input[name="email"]').should("be.disabled");
  });

  // ─── Edit Mode ────────────────────────────────────────────────────────────────

  it("clicking Edit Profile shows Save and Cancel buttons", () => {
    visitProfile();
    cy.contains("Edit Profile").click();
    cy.contains("Save").should("be.visible");
    cy.contains("Cancel").should("be.visible");
  });

  it("clicking Edit Profile hides the Edit Profile button", () => {
    visitProfile();
    cy.contains("Edit Profile").click();
    cy.contains("Edit Profile").should("not.exist");
  });

  it("First Name field becomes editable after clicking Edit Profile", () => {
    visitProfile();
    cy.contains("Edit Profile").click();
    cy.get('input[name="firstName"]').should("not.be.disabled");
  });

  it("Last Name field becomes editable after clicking Edit Profile", () => {
    visitProfile();
    cy.contains("Edit Profile").click();
    cy.get('input[name="lastName"]').should("not.be.disabled");
  });

  it("Email field stays disabled even in edit mode", () => {
    visitProfile();
    cy.contains("Edit Profile").click();
    cy.get('input[name="email"]').should("be.disabled");
  });

  it("allows updating First Name in edit mode", () => {
    visitProfile();
    cy.contains("Edit Profile").click();
    cy.get('input[name="firstName"]').clear().type("Jane");
    cy.get('input[name="firstName"]').should("have.value", "Jane");
  });

  it("allows updating Last Name in edit mode", () => {
    visitProfile();
    cy.contains("Edit Profile").click();
    cy.get('input[name="lastName"]').clear().type("Smith");
    cy.get('input[name="lastName"]').should("have.value", "Smith");
  });

  it("clicking Cancel restores original field values", () => {
    visitProfile();
    cy.contains("Edit Profile").click();
    cy.get('input[name="firstName"]').clear().type("Changed");
    cy.contains("Cancel").click();
    cy.get('input[name="firstName"]').should("have.value", "John");
  });

  it("clicking Cancel returns to view mode (Edit Profile button reappears)", () => {
    visitProfile();
    cy.contains("Edit Profile").click();
    cy.contains("Cancel").click();
    cy.contains("Edit Profile").should("be.visible");
  });

  // ─── Save Profile ─────────────────────────────────────────────────────────────

  it("calls update API and exits edit mode on successful save", () => {
    cy.intercept("PUT", `**/user/${mockUser._id}**`, {
      statusCode: 200,
      body: { user: { ...mockUser, firstName: "Jane", lastName: "Smith" } },
    }).as("updateProfile");

    visitProfile();
    cy.contains("Edit Profile").click();
    cy.get('input[name="firstName"]').clear().type("Jane");
    cy.get('input[name="lastName"]').clear().type("Smith");
    cy.contains("Save").click();
    cy.wait("@updateProfile");

    // Edit mode should close
    cy.contains("Edit Profile").should("be.visible");
    cy.contains("Save").should("not.exist");
  });

  it("shows loading state on Save button during API call", () => {
    cy.intercept("PUT", `**/user/${mockUser._id}**`, (req) => {
      req.reply({
        statusCode: 200,
        body: { user: mockUser },
        delay: 500,
      });
    }).as("slowUpdate");

    visitProfile();
    cy.contains("Edit Profile").click();
    cy.contains("Save").click();

    // During loading, Save button should be disabled
    cy.contains("Save").should("be.disabled");
  });

  // ─── Delete Account Modal ─────────────────────────────────────────────────────

  it("clicking Delete Account opens the confirmation modal", () => {
    visitProfile();
    cy.contains("Delete Account").click();
    cy.contains("Delete Account?").should("be.visible");
  });

  it("modal shows the warning message", () => {
    visitProfile();
    cy.contains("Delete Account").click();
    cy.contains("This action cannot be undone").should("be.visible");
    cy.contains("All your data will be permanently deleted").should("be.visible");
  });

  it("modal shows Yes, Delete and Cancel buttons", () => {
    visitProfile();
    cy.contains("Delete Account").click();
    cy.contains("Yes, Delete").should("be.visible");
    cy.contains("Cancel").should("be.visible");
  });

  it("clicking Cancel in modal closes the modal", () => {
    visitProfile();
    cy.contains("Delete Account").click();
    cy.contains("Delete Account?").should("be.visible");

    // Click the Cancel button inside the modal
    cy.get(".fixed").contains("Cancel").click();
    cy.contains("Delete Account?").should("not.exist");
  });

  it("clicking Yes, Delete calls the delete API and redirects to /signup", () => {
    cy.intercept("DELETE", `**/user/${mockUser._id}**`, {
      statusCode: 200,
      body: { message: "Account deleted" },
    }).as("deleteAccount");

    visitProfile();
    cy.contains("Delete Account").click();
    cy.contains("Yes, Delete").click();
    cy.wait("@deleteAccount");

    cy.url().should("include", "/signup");
  });

  it("shows loading state on Yes, Delete button during API call", () => {
    cy.intercept("DELETE", `**/user/${mockUser._id}**`, (req) => {
      req.reply({
        statusCode: 200,
        body: { message: "Deleted" },
        delay: 500,
      });
    }).as("slowDelete");

    visitProfile();
    cy.contains("Delete Account").click();
    cy.contains("Yes, Delete").click();

    cy.contains("Deleting...").should("be.visible");
  });

  // ─── Loading State ────────────────────────────────────────────────────────────

  it("shows loading spinner while profile is being fetched", () => {
    cy.intercept("GET", "/api/history", { statusCode: 200, body: [] });
    cy.intercept("GET", `**/user/${mockUser._id}**`, (req) => {
      req.reply({ statusCode: 200, body: mockUser, delay: 1000 });
    }).as("slowProfile");

    cy.visit("/dashboard/profile", {
      onBeforeLoad(win) {
        win.localStorage.setItem(
          "token",
          JSON.stringify({ user: mockUser, token: TOKEN })
        );
      },
    });
    cy.setCookie("token", TOKEN);

    cy.contains("Loading profile...").should("be.visible");
    cy.get(".animate-spin").should("exist");
  });

  // ─── File Upload ──────────────────────────────────────────────────────────────

  it("hidden file input exists for photo upload", () => {
    visitProfile();
    cy.get('input[type="file"]').should("exist");
    cy.get('input[type="file"]').should("have.attr", "accept", "image/*");
  });

  it("Upload Photo button is visible and not disabled by default", () => {
    visitProfile();
    cy.contains("Upload Photo").should("be.visible").should("not.be.disabled");
  });

  // ─── Redirect when no user ────────────────────────────────────────────────────

  it("redirects to /signin when token exists but user data cannot be loaded", () => {
    cy.intercept("GET", "/api/history", { statusCode: 200, body: [] });
    // Stub the profile API to fail
    cy.intercept("GET", "**/user/**", {
      statusCode: 401,
      body: { message: "Unauthorized" },
    }).as("failProfile");

    cy.visit("/dashboard/profile", {
      onBeforeLoad(win) {
        // Token is a plain string (no user object inside) so userId can't be parsed
        win.localStorage.setItem("token", TOKEN);
      },
    });
    cy.setCookie("token", TOKEN);

    // No user in store + no userId → redirects to /signin
    cy.url().should("include", "/signin");
  });
});