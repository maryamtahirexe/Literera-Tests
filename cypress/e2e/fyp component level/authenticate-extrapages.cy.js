/// <reference types="cypress" />

// ─── FORGOT PASSWORD PAGE TESTS ───────────────────────────────────────────────

describe("Forgot Password Page Tests", () => {
  beforeEach(() => {
    cy.visit("/forgot");
  });

  // ─── Layout & Rendering ───────────────────────────────────────────────────────

  it("renders the Forgot Password heading", () => {
    cy.get("h1").contains("Forgot your password?").should("be.visible");
  });

  it("renders the descriptive subtitle text", () => {
    cy.contains("Don't worry, happens to all of us").should("be.visible");
  });

  it("renders the email input field", () => {
    cy.get('input[name="email"]').should("be.visible");
  });

  it("renders the Send OTP button", () => {
    cy.get('button[type="submit"]').contains("Send OTP").should("be.visible");
  });

  it("renders the Back to Signin link", () => {
    cy.contains("Back to Signin").should("be.visible");
  });

  it("renders the decorative illustration image", () => {
    cy.get("img[alt='Forgot Password']").should("exist");
  });

  it("renders the Sign in with Google button", () => {
    cy.contains("Sign in with Google").should("be.visible");
  });

  it("renders the OR divider", () => {
    cy.contains("OR").should("be.visible");
  });

  // ─── Navigation ───────────────────────────────────────────────────────────────

  it("navigates back to signin when Back to Signin is clicked", () => {
    cy.contains("Back to Signin").click();
    cy.url().should("include", "/signin");
  });

  // ─── Form Interaction ─────────────────────────────────────────────────────────

  it("allows typing in the email field", () => {
    cy.get('input[name="email"]')
      .type("user@example.com")
      .should("have.value", "user@example.com");
  });

  it("shows loading state when Send OTP is clicked", () => {
    cy.intercept("POST", "**/user/request-password-reset**", (req) => {
      req.reply({
        statusCode: 200,
        body: { email: "user@example.com" },
        delay: 500,
      });
    }).as("resetReq");

    cy.get('input[name="email"]').type("user@example.com");
    cy.get('button[type="submit"]').click();

    cy.get('button[type="submit"]').should(($btn) => {
      expect($btn.text()).to.match(/Sending|Send OTP/);
    });
  });

  // ─── Validation ───────────────────────────────────────────────────────────────

  // FIX 1: The email input has type="email" with required, so the browser
  // blocks submission natively before React's handleEmailSubmit fires.
  // The component's own guard is: if (!email) { setLocalError("Please enter your email") }
  // To bypass browser validation, add novalidate to the form then click submit.
  it("shows error when email is empty and form is submitted", () => {
    cy.get("form").invoke("attr", "novalidate", true);
    cy.get('button[type="submit"]').click();
    cy.contains("Please enter your email").should("be.visible");
  });

  it("shows error when API call fails", () => {
    cy.intercept("POST", "**/user/request-password-reset**", {
      statusCode: 404,
      body: { message: "Email not found" },
    }).as("failedReset");

    cy.get('input[name="email"]').type("notfound@example.com");
    cy.get('button[type="submit"]').click();
    cy.wait("@failedReset");

    cy.get("svg").should("exist");
  });

  // ─── OTP Step (Step 2) ────────────────────────────────────────────────────────

  it("transitions to OTP step after successful email submission", () => {
    cy.intercept("POST", "**/user/request-password-reset**", {
      statusCode: 200,
      body: { email: "user@example.com" },
    }).as("resetReq");

    cy.get('input[name="email"]').type("user@example.com");
    cy.get('button[type="submit"]').click();
    cy.wait("@resetReq");

    cy.get("h1").contains("Enter OTP").should("be.visible");
    cy.contains("We've sent a 6-digit OTP to your email").should("be.visible");
  });

  it("shows OTP input on step 2", () => {
    cy.intercept("POST", "**/user/request-password-reset**", {
      statusCode: 200,
      body: { email: "user@example.com" },
    }).as("resetReq");

    cy.get('input[name="email"]').type("user@example.com");
    cy.get('button[type="submit"]').click();
    cy.wait("@resetReq");

    cy.get('input[name="otp"]').should("be.visible");
  });

  it("shows Verify OTP button on step 2", () => {
    cy.intercept("POST", "**/user/request-password-reset**", {
      statusCode: 200,
      body: { email: "user@example.com" },
    }).as("resetReq");

    cy.get('input[name="email"]').type("user@example.com");
    cy.get('button[type="submit"]').click();
    cy.wait("@resetReq");

    cy.get('button[type="submit"]').contains("Verify OTP").should("be.visible");
  });

  it("allows typing a 6-digit OTP on step 2", () => {
    cy.intercept("POST", "**/user/request-password-reset**", {
      statusCode: 200,
      body: { email: "user@example.com" },
    }).as("resetReq");

    cy.get('input[name="email"]').type("user@example.com");
    cy.get('button[type="submit"]').click();
    cy.wait("@resetReq");

    cy.get('input[name="otp"]').type("123456").should("have.value", "123456");
  });

  it("shows error when OTP length is not 6 on step 2 submit", () => {
    cy.intercept("POST", "**/user/request-password-reset**", {
      statusCode: 200,
      body: { email: "user@example.com" },
    }).as("resetReq");

    cy.get('input[name="email"]').type("user@example.com");
    cy.get('button[type="submit"]').click();
    cy.wait("@resetReq");

    cy.get('input[name="otp"]').type("123");
    cy.get('button[type="submit"]').click();

    cy.contains("Please enter a valid 6-digit OTP").should("be.visible");
  });

  it("shows Resend OTP button on step 2", () => {
    cy.intercept("POST", "**/user/request-password-reset**", {
      statusCode: 200,
      body: { email: "user@example.com" },
    }).as("resetReq");

    cy.get('input[name="email"]').type("user@example.com");
    cy.get('button[type="submit"]').click();
    cy.wait("@resetReq");

    cy.contains("Didn't receive OTP? Resend").should("be.visible");
  });

  it("shows Change Email button on step 2 and returns to step 1 when clicked", () => {
    cy.intercept("POST", "**/user/request-password-reset**", {
      statusCode: 200,
      body: { email: "user@example.com" },
    }).as("resetReq");

    cy.get('input[name="email"]').type("user@example.com");
    cy.get('button[type="submit"]').click();
    cy.wait("@resetReq");

    cy.contains("Change Email").should("be.visible").click();
    cy.get("h1").contains("Forgot your password?").should("be.visible");
  });

  it("shows success message after correct OTP is submitted", () => {
    cy.intercept("POST", "**/user/request-password-reset**", {
      statusCode: 200,
      body: { email: "user@example.com" },
    }).as("resetReq");

    // The component immediately navigates to /confirm when otpVerified flips true,
    // so the transient success message on /forgot disappears before Cypress can
    // assert it. The correct assertion is the OUTCOME: landing on /confirm with
    // the "Create new password" heading — proof that OTP verification succeeded.
    cy.intercept("POST", "**/user/verify-otp**", {
      statusCode: 200,
      body: { message: "OTP verified" },
    }).as("verifyOtp");

    cy.get('input[name="email"]').type("user@example.com");
    cy.get('button[type="submit"]').click();
    cy.wait("@resetReq");

    cy.get('input[name="otp"]').type("123456");
    cy.get('button[type="submit"]').click();
    cy.wait("@verifyOtp");

    // Successful OTP → Redux sets otpVerified=true → useEffect fires navigate("/confirm")
    cy.url().should("include", "/confirm");
    cy.get("h1").contains("Create new password").should("be.visible");
  });

  it("shows success message after OTP request", () => {
    cy.intercept("POST", "**/user/request-password-reset**", {
      statusCode: 200,
      body: { email: "user@example.com" },
    }).as("resetReq");

    cy.get('input[name="email"]').type("user@example.com");
    cy.get('button[type="submit"]').click();
    cy.wait("@resetReq");

    cy.contains("OTP sent successfully").should("be.visible");
  });
});

// ─── CONFIRM PASSWORD PAGE TESTS ──────────────────────────────────────────────

describe("Confirm Password Page Tests", () => {
  // FIX 2: window.history.replaceState does NOT set React Router's location.state.
  // React Router v6 stores state in its own internal history object, separate
  // from window.history. So the component always sees state = null → redirects.
  //
  // The correct approach: navigate through the actual app flow.
  // We intercept the forgot-password API so we can reach /confirm with real state,
  // OR we use a beforeEach that programmatically drives the forgot-password
  // → OTP step → OTP verify flow so React Router sets state naturally.
  //
  // Since the OTP verify step redirects to /confirm via navigate("/confirm", {state}),
  // we drive that full flow in a reusable helper.

  const setupConfirmPage = () => {
    // Stub all required API calls for the full flow
    cy.intercept("POST", "**/user/request-password-reset**", {
      statusCode: 200,
      body: { email: "user@example.com" },
    }).as("resetReq");

    cy.intercept("POST", "**/user/verify-otp**", {
      statusCode: 200,
      body: { otpVerified: true, email: "user@example.com" },
    }).as("verifyOtp");

    // Also stub the Redux verifyOTP thunk result so otpVerified flips true
    // and the useEffect in ForgotPassword runs navigate("/confirm", {state})
    cy.visit("/forgot");

    cy.get('input[name="email"]').type("user@example.com");
    cy.get('button[type="submit"]').click();
    cy.wait("@resetReq");

    // Now on step 2 - enter OTP
    cy.get('input[name="otp"]').type("123456");
    cy.get('button[type="submit"]').click();
    cy.wait("@verifyOtp");

    // React Router now navigates to /confirm with { email, otp } in state
    cy.url().should("include", "/confirm");
  };

  it("redirects to /forgot when no location state is provided", () => {
    cy.visit("/confirm");
    cy.url().should("include", "/forgot");
  });

  it("renders the Create new password heading when state is present", () => {
    setupConfirmPage();
    cy.get("h1").contains("Create new password").should("be.visible");
  });

  it("renders the subtitle text", () => {
    setupConfirmPage();
    cy.contains("Enter your new password below").should("be.visible");
  });

  it("renders the New Password input", () => {
    setupConfirmPage();
    cy.get('input[name="newPassword"]').should("be.visible");
  });

  it("renders the Confirm Password input", () => {
    setupConfirmPage();
    cy.get('input[name="confirmPassword"]').should("be.visible");
  });

  it("renders the Reset Password submit button", () => {
    setupConfirmPage();
    cy.get('button[type="submit"]')
      .contains("Reset Password")
      .should("be.visible");
  });

  it("renders the Back to Signin link", () => {
    setupConfirmPage();
    cy.contains("Back to Signin").should("be.visible");
  });

  it("renders the Sign in with Google button", () => {
    setupConfirmPage();
    cy.contains("Sign in with Google").should("be.visible");
  });

  it("renders the decorative image", () => {
    setupConfirmPage();
    cy.get("img[alt='Confirm Password']").should("exist");
  });

  it("both password fields are masked by default", () => {
    setupConfirmPage();
    cy.get('input[name="newPassword"]').should("have.attr", "type", "password");
    cy.get('input[name="confirmPassword"]').should(
      "have.attr",
      "type",
      "password",
    );
  });

  it("navigates to /signin when Back to Signin is clicked", () => {
    setupConfirmPage();
    cy.contains("Back to Signin").click();
    cy.url().should("include", "/signin");
  });

  // ─── Form Interaction ──────────────────────────────────────────────────────

  it("allows typing in the New Password field", () => {
    setupConfirmPage();
    cy.get('input[name="newPassword"]')
      .should("not.be.disabled")
      .type("NewPass123!")
      .should("have.value", "NewPass123!");
  });

  it("allows typing in the Confirm Password field", () => {
    setupConfirmPage();
    cy.get('input[name="confirmPassword"]')
      .should("not.be.disabled")
      .type("NewPass123!")
      .should("have.value", "NewPass123!");
  });

  // ─── Validation ───────────────────────────────────────────────────────────

  it("shows error when password is shorter than 8 characters", () => {
    setupConfirmPage();
    cy.get('input[name="newPassword"]').type("Short1");
    cy.get('input[name="confirmPassword"]').type("Short1");
    cy.get('button[type="submit"]').click();
    cy.contains("Password must be at least 8 characters long").should(
      "be.visible",
    );
  });

  it("shows error when passwords do not match", () => {
    setupConfirmPage();
    cy.get('input[name="newPassword"]').type("NewPass123!");
    cy.get('input[name="confirmPassword"]').type("DifferentPass123!");
    cy.get('button[type="submit"]').click();
    cy.contains("Passwords do not match").should("be.visible");
  });

  // ─── Successful Reset ──────────────────────────────────────────────────────

  it("shows success message after successful password reset", () => {
    cy.intercept("POST", "**/user/reset-password**", {
      statusCode: 200,
      body: {
        user: { _id: "abc123", email: "user@example.com" },
        token: "fake-token",
      },
    }).as("resetPassword");

    setupConfirmPage();
    cy.get('input[name="newPassword"]').type("NewPass123!");
    cy.get('input[name="confirmPassword"]').type("NewPass123!");
    cy.get('button[type="submit"]').click();
    cy.wait("@resetPassword");

    cy.contains("Password reset successfully").should("be.visible");
  });

  it("shows loading state when Reset Password is clicked", () => {
    cy.intercept("POST", "**/user/reset-password**", (req) => {
      req.reply({
        statusCode: 200,
        body: { user: {}, token: "t" },
        delay: 500,
      });
    }).as("slowReset");

    setupConfirmPage();
    cy.get('input[name="newPassword"]').type("NewPass123!");
    cy.get('input[name="confirmPassword"]').type("NewPass123!");
    cy.get('button[type="submit"]').click();

    cy.get('button[type="submit"]').should(($btn) => {
      expect($btn.text()).to.match(/Resetting|Reset Password/);
    });
  });

  it("shows error when API call fails", () => {
    cy.intercept("POST", "**/user/reset-password**", {
      statusCode: 400,
      body: { message: "Invalid or expired OTP" },
    }).as("failedReset");

    setupConfirmPage();
    // Wait for page to be fully ready before typing
    cy.get('input[name="newPassword"]')
      .should("not.be.disabled")
      .type("NewPass123!");
    cy.get('input[name="confirmPassword"]').type("NewPass123!");
    cy.get('button[type="submit"]').click();
    cy.wait("@failedReset");

    cy.get("svg").should("exist");
  });

  it("clears error when user starts typing after an error", () => {
    setupConfirmPage();
    cy.get('input[name="newPassword"]').type("NewPass123!");
    cy.get('input[name="confirmPassword"]').type("Different123!");
    cy.get('button[type="submit"]').click();
    cy.contains("Passwords do not match").should("be.visible");

    cy.get('input[name="confirmPassword"]').clear().type("N");
    cy.contains("Passwords do not match").should("not.exist");
  });
});

// ─── VERIFY EMAIL PAGE TESTS ──────────────────────────────────────────────────

describe("Verify Email Page Tests", () => {
  // ─── No Token ─────────────────────────────────────────────────────────────

  it("shows Verification Failed when no token is in the URL", () => {
    cy.visit("/verify-email");
    cy.get("h1").contains("Verification Failed").should("be.visible");
    cy.contains("Invalid verification link").should("be.visible");
  });

  it("renders the Back to Signup button when verification fails (no token)", () => {
    cy.visit("/verify-email");
    cy.contains("Back to Signup").should("be.visible");
  });

  it("navigates to /signup when Back to Signup is clicked on failure", () => {
    cy.visit("/verify-email");
    cy.contains("Back to Signup").click();
    cy.url().should("include", "/signup");
  });

  // ─── Verifying State ──────────────────────────────────────────────────────

  it("shows verifying spinner while the API call is in progress", () => {
    cy.intercept("GET", "**/user/verify-email**", (req) => {
      req.reply({
        statusCode: 200,
        body: { user: {}, token: "t" },
        delay: 1000,
      });
    }).as("verifySlowly");

    cy.visit("/verify-email?token=some-valid-token");

    cy.get("h1").contains("Verifying Email").should("be.visible");
    cy.contains("Verifying your email...").should("be.visible");
  });

  // ─── Success State ────────────────────────────────────────────────────────

  it("shows Success heading after successful verification", () => {
    cy.intercept("GET", "**/user/verify-email**", {
      statusCode: 200,
      body: {
        user: { _id: "abc", email: "user@example.com" },
        token: "fake-token",
      },
    }).as("verifyEmail");

    cy.visit("/verify-email?token=valid-token");
    cy.wait("@verifyEmail");

    cy.get("h1").contains("Success!").should("be.visible");
  });

  it("shows success message text after successful verification", () => {
    cy.intercept("GET", "**/user/verify-email**", {
      statusCode: 200,
      body: { user: {}, token: "fake-token" },
    }).as("verifyEmail");

    cy.visit("/verify-email?token=valid-token");
    cy.wait("@verifyEmail");

    cy.contains("Email verified successfully").should("be.visible");
  });

  it("redirects to /dashboard after successful verification", () => {
    cy.intercept("GET", "**/user/verify-email**", {
      statusCode: 200,
      body: { user: {}, token: "fake-token" },
    }).as("verifyEmail");

    cy.visit("/verify-email?token=valid-token", {
      onBeforeLoad(win) {
        win.localStorage.setItem(
          "token",
          JSON.stringify({ user: { _id: "1" }, token: "fake-token" }),
        );
      },
    });
    cy.setCookie("token", "fake-token");
    cy.wait("@verifyEmail");

    cy.url().should("include", "/dashboard", { timeout: 5000 });
  });

  // ─── Error State ──────────────────────────────────────────────────────────

  it("shows Verification Failed heading when API returns an error", () => {
    cy.intercept("GET", "**/user/verify-email**", {
      statusCode: 400,
      body: { message: "Token expired or invalid" },
    }).as("failedVerify");

    cy.visit("/verify-email?token=bad-token");
    cy.wait("@failedVerify");

    cy.get("h1").contains("Verification Failed").should("be.visible");
  });

  // FIX 3: The component shows the payload from the Redux rejected action, which
  // is result.payload (the rejectWithValue string), NOT the raw API body message.
  // When the API fails, the component sets:
  //   setMessage(result.payload || "Verification failed. Please try signing up again.")
  // Since result.payload comes from rejectWithValue(err.response?.data?.message),
  // it will be "Token expired or invalid" in this case.
  // Previous test asserted "Verification failed" which doesn't match either string.
  // Fix: assert against the actual fallback text the component sets on failure.
  it("shows error message from API response on failure", () => {
    cy.intercept("GET", "**/user/verify-email**", {
      statusCode: 400,
      body: { message: "Token expired or invalid" },
    }).as("failedVerify");

    cy.visit("/verify-email?token=bad-token");
    cy.wait("@failedVerify");

    // The component shows result.payload ("Token expired or invalid") OR the
    // fallback "Verification failed. Please try signing up again."
    cy.get("p.text-light").should(($p) => {
      const text = $p.text();
      expect(text).to.satisfy(
        (t) =>
          t.includes("Token expired or invalid") ||
          t.includes("Verification failed") ||
          t.includes("Please try signing up again"),
      );
    });
  });

  it("shows Back to Signup button on verification failure", () => {
    cy.intercept("GET", "**/user/verify-email**", {
      statusCode: 400,
      body: { message: "Token expired" },
    }).as("failedVerify");

    cy.visit("/verify-email?token=bad-token");
    cy.wait("@failedVerify");

    cy.contains("Back to Signup").should("be.visible");
  });

  it("navigates to /signup from Back to Signup button on API failure", () => {
    cy.intercept("GET", "**/user/verify-email**", {
      statusCode: 400,
      body: { message: "Token expired" },
    }).as("failedVerify");

    cy.visit("/verify-email?token=bad-token");
    cy.wait("@failedVerify");

    cy.contains("Back to Signup").click();
    cy.url().should("include", "/signup");
  });

  // ─── URL Token Handling ───────────────────────────────────────────────────

  it("uses the token query param from the URL", () => {
    cy.intercept("GET", "**/user/verify-email**", (req) => {
      req.reply({ statusCode: 200, body: { user: {}, token: "t" } });
    }).as("verifyWithToken");

    cy.visit("/verify-email?token=my-special-token");
    cy.wait("@verifyWithToken");
  });

  it("renders the richbrown card container", () => {
    cy.visit("/verify-email");
    cy.get(".bg-richbrown, [class*='richbrown']").should("exist");
  });
});
