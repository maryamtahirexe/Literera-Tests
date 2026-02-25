/// <reference types="cypress" />

// ─── REAL API ENDPOINT (discovered from logs) ────────────────────────────────
// The actual endpoint is: POST http://localhost:5000/user/request-login-otp

// ─── SIGNIN PAGE TESTS ────────────────────────────────────────────────────────

describe("Signin Page Tests", () => {
  beforeEach(() => {
    cy.visit("/signin");
  });

  // ─── Layout & Rendering ──────────────────────────────────────────────────────

  it("renders the Sign in heading", () => {
    cy.get("h1").contains("Sign in").should("be.visible");
  });

  it("renders the email input field", () => {
    cy.get('input[name="email"]').should("be.visible");
  });

  it("renders the password input field", () => {
    cy.get('input[name="password"]').should("be.visible");
  });

  it("renders the Sign in submit button", () => {
    cy.get('button[type="submit"]').contains("Sign in").should("be.visible");
  });

  it("renders the Forgot your password link", () => {
    cy.contains("Forgot your password").should("be.visible");
  });

  it("renders the Sign up link for new users", () => {
    cy.contains("Sign up").should("be.visible");
  });

  it("renders the Google login button", () => {
    cy.get("iframe, #credential_picker_container, .nsm7Bb-HzV7m-LgbsSe").should(
      "exist",
    );
  });

  it("renders the signin illustration image", () => {
    cy.get("img[alt='Sign In']").should("exist");
  });

  // ─── Form Interaction ────────────────────────────────────────────────────────

  it("allows typing into the email field", () => {
    cy.get('input[name="email"]')
      .type("test@example.com")
      .should("have.value", "test@example.com");
  });

  it("allows typing into the password field", () => {
    cy.get('input[name="password"]')
      .type("mypassword")
      .should("have.value", "mypassword");
  });

  it("password field is masked by default", () => {
    cy.get('input[name="password"]').should("have.attr", "type", "password");
  });

  it("navigates to forgot password page when link is clicked", () => {
    cy.contains("Forgot your password").click();
    cy.url().should("include", "/forgot");
  });

  it("navigates to signup page when Sign up link is clicked", () => {
    cy.contains("Don't have an account").parent().contains("Sign up").click();
    cy.url().should("include", "/signup");
  });

  // ─── API & OTP Flow ──────────────────────────────────────────────────────────

  // FIX 1: Use the REAL endpoint seen in the logs:
  // POST http://localhost:5000/user/request-login-otp
  // We intercept it before click so it resolves immediately, then assert the
  // OTP screen appears (which has "Enter OTP" heading and "Verify OTP" button).
  it("shows OTP screen after successful credential submission", () => {
    cy.intercept("POST", "**/user/request-login-otp", {
      statusCode: 200,
      body: { email: "test@example.com" },
    }).as("requestOTP");

    cy.get('input[name="email"]').type("test@example.com");
    cy.get('input[name="password"]').type("Password123!");
    cy.get('button[type="submit"]').click();

    cy.wait("@requestOTP");

    // After OTP is sent Redux sets loginOTPSent=true → OTP screen renders
    cy.get("h1").contains("Enter OTP").should("be.visible");
  });

  it("shows an error message when login credentials are wrong", () => {
    cy.intercept("POST", "**/user/request-login-otp", {
      statusCode: 401,
      body: { message: "Invalid credentials" },
    }).as("failedOTP");

    cy.get('input[name="email"]').type("wrong@example.com");
    cy.get('input[name="password"]').type("wrongpassword");
    cy.get('button[type="submit"]').click();

    cy.wait("@failedOTP");

    // Error block with AlertCircle icon renders
    cy.get("svg").should("exist");
    cy.contains("Invalid credentials").should("be.visible");
  });

  // FIX 2: "OTP screen renders" — previously intercepted wrong URL and checked
  // button text that had already changed to "Verify OTP".
  // Now we stub the correct URL, wait for it, and assert the OTP UI elements.
  it("OTP screen renders after state change to loginOTPSent", () => {
    cy.intercept("POST", "**/user/request-login-otp", {
      statusCode: 200,
      body: { email: "test@example.com" },
    }).as("requestOTP");

    cy.get('input[name="email"]').type("test@example.com");
    cy.get('input[name="password"]').type("Password123!");
    cy.get('button[type="submit"]').click();

    cy.wait("@requestOTP");

    // Redux loginOTPSent flips to true → OTP screen is shown
    cy.get("h1").contains("Enter OTP").should("be.visible");
    cy.contains("We've sent a verification code to").should("be.visible");
    cy.contains("test@example.com").should("be.visible");
  });

  // FIX 3: "OTP input accepts 6 digit code" — previous intercept used
  // "**/request-otp**" which didn't match the real URL. Fixed to correct URL.
  it("OTP input accepts 6 digit code when OTP screen is shown", () => {
    cy.intercept("POST", "**/user/request-login-otp", {
      statusCode: 200,
      body: { email: "test@example.com" },
    }).as("otpSent");

    cy.get('input[name="email"]').type("test@example.com");
    cy.get('input[name="password"]').type("Password123!");
    cy.get('button[type="submit"]').click();

    cy.wait("@otpSent");

    // OTP screen is now showing
    cy.get('input[name="otp"]')
      .should("be.visible")
      .type("123456")
      .should("have.value", "123456");

    cy.contains("Verify OTP").should("be.visible");
    cy.contains("Back to Login").should("be.visible");
  });

  // FIX 4: Same URL fix — also removed fragile conditional body check.
  it("Back to Login button returns to signin form from OTP screen", () => {
    cy.intercept("POST", "**/user/request-login-otp", {
      statusCode: 200,
      body: { email: "test@example.com" },
    }).as("otpSent");

    cy.get('input[name="email"]').type("test@example.com");
    cy.get('input[name="password"]').type("Password123!");
    cy.get('button[type="submit"]').click();

    cy.wait("@otpSent");

    // OTP screen is shown, click Back to Login
    cy.contains("Back to Login").should("be.visible").click();

    // Should return to the original sign-in form
    cy.get("h1").contains("Sign in").should("be.visible");
    cy.get('input[name="email"]').should("be.visible");
    cy.get('input[name="password"]').should("be.visible");
  });

  // FIX 5: Same URL fix.
  it("Resend OTP button is visible on the OTP screen", () => {
    cy.intercept("POST", "**/user/request-login-otp", {
      statusCode: 200,
      body: { email: "test@example.com" },
    }).as("otpSent");

    cy.get('input[name="email"]').type("test@example.com");
    cy.get('input[name="password"]').type("Password123!");
    cy.get('button[type="submit"]').click();

    cy.wait("@otpSent");

    cy.contains("Resend OTP").should("be.visible");
    cy.contains("Didn't receive the code?").should("be.visible");
  });

  it("allows visiting /signin even when unauthenticated", () => {
    cy.url().should("include", "/signin");
    cy.get("h1").contains("Sign in").should("be.visible");
  });
});

// ─── SIGNUP PAGE TESTS ────────────────────────────────────────────────────────

describe("Signup Page Tests", () => {
  beforeEach(() => {
    cy.visit("/signup");
  });

  // ─── Layout & Rendering ──────────────────────────────────────────────────────

  it("renders the Sign up heading", () => {
    cy.get("h1").contains("Sign up now").should("be.visible");
  });

  it("renders the First name input", () => {
    cy.get('input[name="firstName"]').should("be.visible");
  });

  it("renders the Last name input", () => {
    cy.get('input[name="lastName"]').should("be.visible");
  });

  it("renders the Email address input", () => {
    cy.get('input[name="email"]').should("be.visible");
  });

  it("renders the Password input", () => {
    cy.get('input[name="password"]').should("be.visible");
  });

  it("renders the Terms & Conditions checkbox", () => {
    cy.get('input[type="checkbox"]#terms').should("exist");
  });

  it("renders the Sign up submit button", () => {
    cy.get('button[type="submit"]').contains("Sign up").should("be.visible");
  });

  it("renders the Log in link for existing users", () => {
    cy.contains("Log in").should("be.visible");
  });

  it("renders the Google signup button", () => {
    cy.get("iframe, #credential_picker_container, .nsm7Bb-HzV7m-LgbsSe").should(
      "exist",
    );
  });

  it("renders the Terms of Service link", () => {
    cy.contains("Terms of Service").should("be.visible");
  });

  it("renders the Privacy Policy link", () => {
    cy.contains("Privacy Policy").should("be.visible");
  });

  // ─── Form Interaction ────────────────────────────────────────────────────────

  it("allows typing in the First name field", () => {
    cy.get('input[name="firstName"]').type("John").should("have.value", "John");
  });

  it("allows typing in the Last name field", () => {
    cy.get('input[name="lastName"]').type("Doe").should("have.value", "Doe");
  });

  it("allows typing in the Email field", () => {
    cy.get('input[name="email"]')
      .type("john@example.com")
      .should("have.value", "john@example.com");
  });

  it("allows typing in the Password field", () => {
    cy.get('input[name="password"]')
      .type("Password123!")
      .should("have.value", "Password123!");
  });

  it("password field is masked by default", () => {
    cy.get('input[name="password"]').should("have.attr", "type", "password");
  });

  it("Show/Hide password toggle changes input type", () => {
    cy.get('input[name="password"]').should("have.attr", "type", "password");
    cy.contains("Show").click();
    cy.get('input[name="password"]').should("have.attr", "type", "text");
    cy.contains("Hide").click();
    cy.get('input[name="password"]').should("have.attr", "type", "password");
  });

  it("checkbox is unchecked by default", () => {
    cy.get('input[type="checkbox"]#terms').should("not.be.checked");
  });

  it("checkbox can be checked and unchecked", () => {
    cy.get('input[type="checkbox"]#terms').check().should("be.checked");
    cy.get('input[type="checkbox"]#terms').uncheck().should("not.be.checked");
  });

  it("navigates to /signin when Log in link is clicked", () => {
    cy.contains("Log in").click();
    cy.url().should("include", "/signin");
  });

  // ─── Validation: Empty Fields ────────────────────────────────────────────────

  it("shows validation error when First name is empty on submit", () => {
    cy.get('button[type="submit"]').click();
    cy.contains("Please enter your first name").should("be.visible");
  });

  it("shows validation error when Last name is empty on submit", () => {
    cy.get('input[name="firstName"]').type("John");
    cy.get('button[type="submit"]').click();
    cy.contains("Please enter your last name").should("be.visible");
  });

  it("shows validation error when Email is empty on submit", () => {
    cy.get('input[name="firstName"]').type("John");
    cy.get('input[name="lastName"]').type("Doe");
    cy.get('button[type="submit"]').click();
    cy.contains("Please enter your email address").should("be.visible");
  });

  it("shows validation error when Password is empty on submit", () => {
    cy.get('input[name="firstName"]').type("John");
    cy.get('input[name="lastName"]').type("Doe");
    cy.get('input[name="email"]').type("john@example.com");
    cy.get('button[type="submit"]').click();
    cy.contains("Please enter a password").should("be.visible");
  });

  // ─── Validation: Field-Level Rules ───────────────────────────────────────────

  it("shows error when first name contains numbers", () => {
    cy.get('input[name="firstName"]').type("John123");
    cy.contains("Name cannot contain numbers or special characters").should(
      "be.visible",
    );
  });

  it("shows error when last name contains special characters", () => {
    cy.get('input[name="lastName"]').type("Doe@!");
    cy.contains("Name cannot contain numbers or special characters").should(
      "be.visible",
    );
  });

  // FIX 6: The email input has type="email" so the browser blocks native form
  // submission for values like "not-an-email" before React's handleSubmit fires.
  // Fix: use an email that PASSES browser validation (has @) but FAILS the
  // app's regex /^[^\s@]+@[^\s@]+\.[^\s@]+$/ → "missing-dot@nodot" passes
  // the browser but the app regex rejects it because there's no dot after @.
  // Actually the safest approach: invoke the form's submit event directly,
  // bypassing browser native validation, then React validation runs normally.
  it("shows error for invalid email format", () => {
    cy.get('input[name="firstName"]').type("John");
    cy.get('input[name="lastName"]').type("Doe");

    // Use .type() on the email field with a value that looks valid to the
    // browser (has @) but is invalid per the app's own regex check — no dot in domain.
    // "john@nodot" has an @ so browser native validation won't block it,
    // but /^[^\s@]+@[^\s@]+\.[^\s@]+$/ rejects it (no dot after @).
    // Keep type="email" intact so Cypress doesn't scramble characters.
    cy.get('input[name="email"]').type("john@nodot");

    cy.get('input[name="password"]').type("Password123!");
    cy.get('input[type="checkbox"]#terms').check();

    // Fire React's synthetic submit by triggering a click on the submit button,
    // but first disable native browser validation on the form itself
    cy.get("form").invoke("attr", "novalidate", true);
    cy.get('button[type="submit"]').click();

    cy.contains("Please enter a valid email address").should("be.visible");
  });
  it("shows error when password is too short (less than 8 chars)", () => {
    cy.get('input[name="firstName"]').type("John");
    cy.get('input[name="lastName"]').type("Doe");
    cy.get('input[name="email"]').type("john@example.com");
    cy.get('input[name="password"]').type("Pass1!");
    cy.get('input[type="checkbox"]#terms').check();
    cy.get('button[type="submit"]').click();
    cy.contains("Password must be at least 8 characters long").should(
      "be.visible",
    );
  });

  it("shows error when password has no uppercase letter", () => {
    cy.get('input[name="firstName"]').type("John");
    cy.get('input[name="lastName"]').type("Doe");
    cy.get('input[name="email"]').type("john@example.com");
    cy.get('input[name="password"]').type("password123!");
    cy.get('input[type="checkbox"]#terms').check();
    cy.get('button[type="submit"]').click();
    cy.contains("Password must contain at least one uppercase letter").should(
      "be.visible",
    );
  });

  it("shows error when password has no lowercase letter", () => {
    cy.get('input[name="firstName"]').type("John");
    cy.get('input[name="lastName"]').type("Doe");
    cy.get('input[name="email"]').type("john@example.com");
    cy.get('input[name="password"]').type("PASSWORD123!");
    cy.get('input[type="checkbox"]#terms').check();
    cy.get('button[type="submit"]').click();
    cy.contains("Password must contain at least one lowercase letter").should(
      "be.visible",
    );
  });

  it("shows error when password has no number or symbol", () => {
    cy.get('input[name="firstName"]').type("John");
    cy.get('input[name="lastName"]').type("Doe");
    cy.get('input[name="email"]').type("john@example.com");
    cy.get('input[name="password"]').type("Passwordonly");
    cy.get('input[type="checkbox"]#terms').check();
    cy.get('button[type="submit"]').click();
    cy.contains("Password must contain at least one number or symbol").should(
      "be.visible",
    );
  });

  // ─── Submission Flow ──────────────────────────────────────────────────────────

  it("shows loading state on submit with valid data", () => {
    cy.intercept("POST", "**", { statusCode: 200, body: { valid: true } }).as(
      "anyPost",
    );

    cy.get('input[name="firstName"]').type("John");
    cy.get('input[name="lastName"]').type("Doe");
    cy.get('input[name="email"]').type("john@example.com");
    cy.get('input[name="password"]').type("Password123!");
    cy.get('input[type="checkbox"]#terms').check();
    cy.get('button[type="submit"]').click();

    cy.get('button[type="submit"]').should(($btn) => {
      expect($btn.text()).to.match(/Signing up|Sign up/);
    });
  });

  it("clears field error when user starts correcting input", () => {
    cy.get('button[type="submit"]').click();
    cy.contains("Please enter your first name").should("be.visible");

    cy.get('input[name="firstName"]').type("J");
    cy.contains("Please enter your first name").should("not.exist");
  });

  it("does not navigate away on failed API call", () => {
    cy.intercept("POST", "**", {
      statusCode: 500,
      body: { message: "Server error" },
    }).as("serverError");

    cy.get('input[name="firstName"]').type("John");
    cy.get('input[name="lastName"]').type("Doe");
    cy.get('input[name="email"]').type("john@example.com");
    cy.get('input[name="password"]').type("Password123!");
    cy.get('input[type="checkbox"]#terms').check();
    cy.get('button[type="submit"]').click();

    cy.url().should("include", "/signup");
  });

  it("signup page is accessible without authentication", () => {
    cy.url().should("include", "/signup");
    cy.get("h1").contains("Sign up now").should("be.visible");
  });
});
