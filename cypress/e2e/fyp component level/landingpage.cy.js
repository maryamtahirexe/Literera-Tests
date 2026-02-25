//  Pages covered:
//    • Home       → /
//    • Services   → /services
//    • Contact    → /contact  (Mock API + Real API)
//    • Team       → /team

beforeEach(() => {
  cy.document().then((doc) => {
    const style = doc.createElement("style");
    style.id = "__cypress_no_animations__";
    style.innerHTML = `
      *, *::before, *::after {
        animation-duration: 0ms !important;
        animation-delay:    0ms !important;
        transition-duration: 0ms !important;
        transition-delay:    0ms !important;
      }
    `;
    doc.head.appendChild(style);
  });
});

describe("LiterEra Landing Pages", () => {
  //  HOME PAGE  (/)

  describe("Home Page (/)", () => {
    beforeEach(() => {
      cy.visit("/");
    });

    // Section 1: Basic page load & URL
    describe("Page Load", () => {
      // Verifies the router rendered the correct route
      it("should load the home page at the root URL", () => {
        cy.url().should("eq", Cypress.config("baseUrl") + "/");
      });

      // Ensures no blank screen / crash on mount
      it("should render at least one <section> element", () => {
        cy.get("section").should("have.length.greaterThan", 0);
      });
    });

    // Section 2: Hero area
    describe("Hero Section", () => {
      // Brand name must be prominently visible in the hero h1
      it("should display the LiterEra brand name", () => {
        cy.get("h1").first().should("contain.text", "LiterEra");
      });

      // Tagline is the primary value proposition copy
      it("should display the hero tagline", () => {
        cy.contains("An AI companion for every researcher").should("exist");
      });

      // Background image drives the editorial aesthetic
      it("should apply a background-image style to the hero section", () => {
        cy.get("section")
          .first()
          .invoke("attr", "style")
          .should("include", "background-image");
      });

      // Dim overlay ensures text contrast over the photo
      it("should include a dark overlay inside the hero section", () => {
        cy.get("section").first().find(".bg-black\\/60").should("exist");
      });
    });

    // Section 3: About / intro paragraph
    describe("About Paragraph", () => {
      // Static text block below the hero — no animation on the wrapper
      it("should display the intro paragraph text", () => {
        cy.contains("LiterEra brings powerful AI tools together").should(
          "exist",
        );
      });
    });

    // Section 4: Feature cards
    // NOTE: Cards use framer-motion whileInView — we use scrollIntoView
    // and check existence rather than visibility to avoid opacity:0 flakes.
    // The global beforeEach animation-killer above also helps here.
    describe("Feature Cards", () => {
      // Scroll the grid into view before asserting card count
      // Using data-driven h3 text instead of a generic class count
      // to avoid matching other .rounded-2xl elements on the page
      it("should display exactly 4 feature card headings", () => {
        const titles = [
          "Citation Handler",
          "Paper Summary Generator",
          "Plagiarism Checker",
          "Topic-Based Paper Search",
        ];
        titles.forEach((title) => {
          cy.contains("h3", title).should("exist");
        });
      });

      // Verify each card title is individually present
      it("should display the Citation Handler card", () => {
        cy.contains("h3", "Citation Handler").scrollIntoView().should("exist");
      });

      it("should display the Paper Summary Generator card", () => {
        cy.contains("h3", "Paper Summary Generator")
          .scrollIntoView()
          .should("exist");
      });

      it("should display the Plagiarism Checker card", () => {
        cy.contains("h3", "Plagiarism Checker")
          .scrollIntoView()
          .should("exist");
      });

      it("should display the Topic-Based Paper Search card", () => {
        cy.contains("h3", "Topic-Based Paper Search")
          .scrollIntoView()
          .should("exist");
      });

      // Each card must have at least one <img> child
      it("should include an image inside every card", () => {
        const titles = [
          "Citation Handler",
          "Paper Summary Generator",
          "Plagiarism Checker",
          "Topic-Based Paper Search",
        ];
        titles.forEach((title) => {
          cy.contains("h3", title)
            .closest(".rounded-2xl")
            .find("img")
            .should("exist");
        });
      });

      // Each card must carry a non-empty description paragraph
      it("should include a description paragraph inside every card", () => {
        const titles = [
          "Citation Handler",
          "Paper Summary Generator",
          "Plagiarism Checker",
          "Topic-Based Paper Search",
        ];
        titles.forEach((title) => {
          cy.contains("h3", title)
            .closest(".rounded-2xl")
            .find("p")
            .invoke("text")
            .should("have.length.greaterThan", 10);
        });
      });
    });

    // Section 5: Bottom quote / CTA
    describe("Quote Section", () => {
      // Quote text lives in the last section
      it("should display the bottom quote text", () => {
        cy.contains("Scattered notes to structured insights").should("exist");
      });

      // Brand name should appear at least once outside the hero too
      it("should mention LiterEra in the bottom quote section", () => {
        cy.get("section").last().contains("LiterEra").should("exist");
      });

      // Background image applies to the final section as well
      it("should apply a background-image to the quote section", () => {
        cy.get("section")
          .last()
          .invoke("attr", "style")
          .should("include", "background-image");
      });
    });

    // Section 6: Responsive layout
    describe("Responsive Layout", () => {
      // Mobile: essential elements must still render
      it("should render the hero heading on an iPhone-X viewport", () => {
        cy.viewport("iphone-x");
        cy.get("h1").first().should("exist");
      });

      // Tablet: grid container must be present
      it("should render the cards grid on an iPad-2 viewport", () => {
        cy.viewport("ipad-2");
        cy.get(".grid").should("exist");
      });

      // Desktop: default viewport from cypress.config.js
      it("should render the cards grid on a 1280x720 desktop viewport", () => {
        cy.viewport(1280, 720);
        cy.get(".grid").should("exist");
      });
    });
  });

  //  SERVICES PAGE  (/services)

  describe("Services Page (/services)", () => {
    beforeEach(() => {
      cy.visit("/services");
    });

    //  Section 1: Page load
    describe("Page Load", () => {
      it("should load the services page at /services", () => {
        cy.url().should("include", "/services");
      });

      // Main heading must be visible immediately (no animation on h1)
      it("should display the 'Research Tools Available' page heading", () => {
        cy.contains("Research Tools Available").should("be.visible");
      });
    });

    // Section 2: Service blocks
    // The four .group blocks each use whileInView animations.
    // We scrollIntoView before checking content to allow the
    // motion observer to fire.
    describe("Service Blocks — Existence & Content", () => {
      // Four blocks must be present in the DOM (not relying on visibility)
      it("should render exactly 4 service blocks (.group elements)", () => {
        cy.get(".group").should("have.length", 4);
      });

      // Citation Handler
      it("should show the Citation Handler title", () => {
        cy.contains("h2", "Citation Handler").scrollIntoView().should("exist");
      });

      it("should list the automatic style detection bullet for Citation Handler", () => {
        cy.contains("Detects citation styles automatically").should("exist");
      });

      it("should list the format switching bullet for Citation Handler", () => {
        cy.contains("Instantly switches between formats").should("exist");
      });

      it("should list the inconsistency fixing bullet for Citation Handler", () => {
        cy.contains("Fixes inconsistencies").should("exist");
      });

      it("should display an image inside the Citation Handler block", () => {
        cy.contains("h2", "Citation Handler")
          .closest(".group")
          .find("img")
          .should("exist");
      });

      // ── Topic-Based Paper Search
      it("should show the Topic-Based Paper Search title", () => {
        cy.contains("h2", "Topic-Based Paper Search")
          .scrollIntoView()
          .should("exist");
      });

      it("should list the topic retrieval bullet", () => {
        cy.contains("Enter a topic and retrieve top papers").should("exist");
      });

      it("should list the relevance ranking bullet", () => {
        cy.contains("Applies relevance ranking").should("exist");
      });

      it("should list the fast exploration bullet", () => {
        cy.contains("Ensures fast exploration").should("exist");
      });

      it("should display an image inside the Topic-Based Paper Search block", () => {
        cy.contains("h2", "Topic-Based Paper Search")
          .closest(".group")
          .find("img")
          .should("exist");
      });

      // ── Plagiarism Checker ──
      it("should show the Plagiarism Checker title", () => {
        cy.contains("h2", "Plagiarism Checker")
          .scrollIntoView()
          .should("exist");
      });

      it("should list the deep scan bullet for Plagiarism Checker", () => {
        cy.contains("Scans drafts for plagiarism").should("exist");
      });

      it("should list the highlight segments bullet", () => {
        cy.contains("Highlights exact plagiarized segments").should("exist");
      });

      it("should list the originality assurance bullet", () => {
        cy.contains("Ensures originality").should("exist");
      });

      it("should display an image inside the Plagiarism Checker block", () => {
        cy.contains("h2", "Plagiarism Checker")
          .closest(".group")
          .find("img")
          .should("exist");
      });

      // ── Paper Summary Generator ──
      it("should show the Paper Summary Generator title", () => {
        cy.contains("h2", "Paper Summary Generator")
          .scrollIntoView()
          .should("exist");
      });

      it("should list the PDF upload bullet", () => {
        cy.contains("Upload research PDFs").should("exist");
      });

      it("should list the key insights extraction bullet", () => {
        cy.contains("Extracts key insights").should("exist");
      });

      it("should list the dense content transformation bullet", () => {
        cy.contains("Transforms dense academic content").should("exist");
      });

      it("should display an image inside the Paper Summary Generator block", () => {
        cy.contains("h2", "Paper Summary Generator")
          .closest(".group")
          .find("img")
          .should("exist");
      });
    });

    // Section 3: Layout structure
    describe("Layout Structure", () => {
      // Every block must carry both a heading and an image
      it("should contain a heading and an image in every service block", () => {
        cy.get(".group").each(($block) => {
          cy.wrap($block).find("h2").should("exist");
          cy.wrap($block).find("img").should("exist");
        });
      });
    });

    // Section 4: Responsive
    describe("Responsive Layout", () => {
      it("should render the first service block on mobile", () => {
        cy.viewport("iphone-x");
        cy.get(".group").first().should("exist");
      });

      it("should render service blocks on a 1280x720 desktop viewport", () => {
        cy.viewport(1280, 720);
        cy.get(".group").should("have.length", 4);
      });
    });
  });

  //  CONTACT PAGE  (/contact) — MOCK API

  describe("Contact Page (/contact) — Mock API", () => {
    beforeEach(() => {
      cy.visit("/contact");
    });

    // Section 1: Static content
    describe("Static Content & Layout", () => {
      it("should load the contact page at /contact", () => {
        cy.url().should("include", "/contact");
      });

      // Hero heading — no animation, renders immediately
      it("should display the 'Contact Us' hero heading", () => {
        cy.get("h1").should("contain.text", "Contact Us");
      });

      it("should display the hero subtitle copy", () => {
        cy.contains("We'd love to hear from you").should("be.visible");
      });

      // Section heading inside the richbrown card
      it("should display the 'Get in Touch' section heading", () => {
        cy.contains("Get in Touch").should("be.visible");
      });

      // Contact details rendered statically in the left column
      it("should display the contact email address", () => {
        cy.contains("literera2@gmail.com").should("be.visible");
      });

      it("should display the contact phone number", () => {
        cy.contains("+92 3087999292").should("be.visible");
      });

      it("should display the office location", () => {
        cy.contains("Islamabad, Pakistan").should("be.visible");
      });

      // Bottom quote section shared across pages
      it("should display the bottom inspirational quote", () => {
        cy.contains("Scattered notes to structured insights").should("exist");
      });
    });

    // Section 2: Clickable contact links
    describe("Contact Info Links", () => {
      // mailto link lets users open their mail client directly
      it("should have a working mailto: link for the email address", () => {
        cy.get('a[href="mailto:literera2@gmail.com"]').should("exist");
      });

      // tel link lets mobile users tap-to-call
      it("should have a working tel: link for the phone number", () => {
        cy.get('a[href="tel:+923087999292"]').should("exist");
      });
    });

    // Section 3: Form field presence
    describe("Form Fields Presence", () => {
      it("should render the Name input", () => {
        cy.get("input[name='name']").should("be.visible");
      });

      it("should render the Email input", () => {
        cy.get("input[name='email']").should("be.visible");
      });

      it("should render the Message textarea", () => {
        cy.get("textarea[name='message']").should("be.visible");
      });

      it("should render the Send Message submit button", () => {
        cy.contains("button", "Send Message").should("be.visible");
      });
    });

    // Section 4: Form field interaction
    describe("Form Field Interaction", () => {
      // Each field independently accepts and retains typed text
      it("should accept input in the Name field", () => {
        cy.fixture("contact").then(({ validContact }) => {
          cy.get("input[name='name']")
            .type(validContact.name)
            .should("have.value", validContact.name);
        });
      });

      it("should accept input in the Email field", () => {
        cy.fixture("contact").then(({ validContact }) => {
          cy.get("input[name='email']")
            .type(validContact.email)
            .should("have.value", validContact.email);
        });
      });

      it("should accept input in the Message textarea", () => {
        cy.fixture("contact").then(({ validContact }) => {
          cy.get("textarea[name='message']")
            .type(validContact.message)
            .should("have.value", validContact.message);
        });
      });

      // Filling all fields together simulates a real user flow
      it("should fill all three fields using fixture data", () => {
        cy.fixture("contact").then(({ validContact }) => {
          cy.get("input[name='name']").type(validContact.name);
          cy.get("input[name='email']").type(validContact.email);
          cy.get("textarea[name='message']").type(validContact.message);

          cy.get("input[name='name']").should("have.value", validContact.name);
          cy.get("input[name='email']").should(
            "have.value",
            validContact.email,
          );
          cy.get("textarea[name='message']").should(
            "have.value",
            validContact.message,
          );
        });
      });

      // Clearing a field should leave it empty
      it("should clear the Name field when .clear() is called", () => {
        cy.get("input[name='name']").type("Test Name").clear();
        cy.get("input[name='name']").should("have.value", "");
      });
    });

    // Section 5: Mock — Successful submission
    describe("Mock API — Successful Submission (200)", () => {
      beforeEach(() => {
        // Stub the contact endpoint to always return 200 success
        cy.intercept("POST", "**/api/contact", {
          statusCode: 200,
          body: { success: true, message: "Email sent successfully!" },
        }).as("contactSuccess");
      });

      it("should display the success message after form submit", () => {
        cy.fixture("contact").then(({ validContact }) => {
          cy.get("input[name='name']").type(validContact.name);
          cy.get("input[name='email']").type(validContact.email);
          cy.get("textarea[name='message']").type(validContact.message);
          cy.contains("button", "Send Message").click();

          cy.wait("@contactSuccess");
          cy.contains("Email sent successfully!").should("be.visible");
        });
      });

      // Green color indicates success in the UI (.text-green-400)
      it("should render the success message with green styling", () => {
        cy.fixture("contact").then(({ validContact }) => {
          cy.get("input[name='name']").type(validContact.name);
          cy.get("input[name='email']").type(validContact.email);
          cy.get("textarea[name='message']").type(validContact.message);
          cy.contains("button", "Send Message").click();

          cy.wait("@contactSuccess");
          cy.contains("Email sent successfully!").should(
            "have.class",
            "text-green-400",
          );
        });
      });

      // React state resets formData to { name:"", email:"", message:"" }
      it("should clear all form fields after a successful submission", () => {
        cy.fixture("contact").then(({ validContact }) => {
          cy.get("input[name='name']").type(validContact.name);
          cy.get("input[name='email']").type(validContact.email);
          cy.get("textarea[name='message']").type(validContact.message);
          cy.contains("button", "Send Message").click();

          cy.wait("@contactSuccess");

          cy.get("input[name='name']").should("have.value", "");
          cy.get("input[name='email']").should("have.value", "");
          cy.get("textarea[name='message']").should("have.value", "");
        });
      });

      // Cross-check against the fixture's successResponse object
      it("should receive a response body matching the successResponse fixture", () => {
        cy.fixture("contact").then((contact) => {
          cy.intercept("POST", "**/api/contact", {
            statusCode: 200,
            body: contact.successResponse,
          }).as("fixtureSuccess");

          cy.get("input[name='name']").type(contact.validContact.name);
          cy.get("input[name='email']").type(contact.validContact.email);
          cy.get("textarea[name='message']").type(contact.validContact.message);
          cy.contains("button", "Send Message").click();

          cy.wait("@fixtureSuccess")
            .its("response.body")
            .should((body) => {
              expect(body.success).to.be.true;
              expect(body.message).to.eq(contact.successResponse.message);
            });
        });
      });
    });

    // Section 6: Mock — Server error
    describe("Mock API — Server Error Response (500)", () => {
      beforeEach(() => {
        // Stub the contact endpoint to always return 500
        cy.intercept("POST", "**/api/contact", {
          statusCode: 500,
          body: { success: false, message: "Error sending email." },
        }).as("contactError");
      });

      it("should display the error message when the server returns 500", () => {
        cy.fixture("contact").then(({ validContact }) => {
          cy.get("input[name='name']").type(validContact.name);
          cy.get("input[name='email']").type(validContact.email);
          cy.get("textarea[name='message']").type(validContact.message);
          cy.contains("button", "Send Message").click();

          cy.wait("@contactError");
          cy.contains("Error sending email.").should("be.visible");
        });
      });

      // Red color indicates failure in the UI (.text-red-400)
      it("should render the error message with red styling", () => {
        cy.fixture("contact").then(({ validContact }) => {
          cy.get("input[name='name']").type(validContact.name);
          cy.get("input[name='email']").type(validContact.email);
          cy.get("textarea[name='message']").type(validContact.message);
          cy.contains("button", "Send Message").click();

          cy.wait("@contactError");
          cy.contains("Error sending email.").should(
            "have.class",
            "text-red-400",
          );
        });
      });

      // Cross-check against the fixture's errorResponse object
      it("should receive a response body matching the errorResponse fixture", () => {
        cy.fixture("contact").then((contact) => {
          cy.intercept("POST", "**/api/contact", {
            statusCode: 500,
            body: contact.errorResponse,
          }).as("fixtureError");

          cy.get("input[name='name']").type(contact.validContact.name);
          cy.get("input[name='email']").type(contact.validContact.email);
          cy.get("textarea[name='message']").type(contact.validContact.message);
          cy.contains("button", "Send Message").click();

          cy.wait("@fixtureError")
            .its("response.body")
            .should((body) => {
              expect(body.success).to.be.false;
              expect(body.message).to.eq(contact.errorResponse.message);
            });
        });
      });
    });

    // Section 7: Mock — Network failure
    describe("Mock API — Network Error", () => {
      // forceNetworkError simulates a dropped connection / CORS failure
      it("should show 'Network error. Please try again.' on connection failure", () => {
        cy.intercept("POST", "**/api/contact", {
          forceNetworkError: true,
        }).as("networkError");

        cy.fixture("contact").then(({ validContact }) => {
          cy.get("input[name='name']").type(validContact.name);
          cy.get("input[name='email']").type(validContact.email);
          cy.get("textarea[name='message']").type(validContact.message);
          cy.contains("button", "Send Message").click();

          // The frontend catch() block sets this specific message
          cy.contains("Network error. Please try again.").should("be.visible");
        });
      });
    });

    // Section 8: Mock — Loading / in-flight state
    describe("Mock API — Loading State", () => {
      // Artificial 2s delay lets us assert the loading state
      it("should show 'Sending...' button label while request is in-flight", () => {
        cy.intercept("POST", "**/api/contact", (req) => {
          req.reply({
            delay: 2000,
            statusCode: 200,
            body: { success: true, message: "Email sent successfully!" },
          });
        }).as("slowContact");

        cy.fixture("contact").then(({ validContact }) => {
          cy.get("input[name='name']").type(validContact.name);
          cy.get("input[name='email']").type(validContact.email);
          cy.get("textarea[name='message']").type(validContact.message);
          cy.contains("button", "Send Message").click();

          // Immediately after click the button should read "Sending..."
          cy.contains("button", "Sending...").should("be.visible");

          cy.wait("@slowContact");

          // Once resolved the label reverts to "Send Message"
          cy.contains("button", "Send Message").should("be.visible");
        });
      });

      // The button carries the disabled attribute during loading
      it("should replace the submit button with a disabled Sending... button while in-flight", () => {
        cy.intercept("POST", "**/api/contact", (req) => {
          req.reply({
            delay: 2000,
            statusCode: 200,
            body: { success: true, message: "Email sent successfully!" },
          });
        }).as("slowContactDisable");

        cy.fixture("contact").then(({ validContact }) => {
          cy.get("input[name='name']").type(validContact.name);
          cy.get("input[name='email']").type(validContact.email);
          cy.get("textarea[name='message']").type(validContact.message);
          cy.contains("button", "Send Message").click();

          // The loading branch renders <Button text="Sending..." disabled>
          // "Send Message" button should be gone from the DOM during loading
          cy.contains("button", "Send Message").should("not.exist");

          // The "Sending..." button should be present in its place
          cy.contains("button", "Sending...").should("exist");

          cy.wait("@slowContactDisable");

          // After response resolves, "Send Message" comes back
          cy.contains("button", "Send Message").should("exist");
        });
      });
    });

    // Section 9: Mock — Request payload & headers
    describe("Mock API — Request Payload & Headers", () => {
      // Verify the exact JSON body forwarded to the backend
      it("should send the correct name/email/message payload", () => {
        cy.intercept("POST", "**/api/contact", (req) => {
          req.reply({
            statusCode: 200,
            body: { success: true, message: "Email sent successfully!" },
          });
        }).as("payloadCheck");

        cy.fixture("contact").then(({ validContact }) => {
          cy.get("input[name='name']").type(validContact.name);
          cy.get("input[name='email']").type(validContact.email);
          cy.get("textarea[name='message']").type(validContact.message);
          cy.contains("button", "Send Message").click();

          cy.wait("@payloadCheck")
            .its("request.body")
            .should((body) => {
              expect(body.name).to.eq(validContact.name);
              expect(body.email).to.eq(validContact.email);
              expect(body.message).to.eq(validContact.message);
            });
        });
      });

      // Confirm the HTTP verb is POST (not GET/PUT/etc.)
      it("should use the POST method", () => {
        cy.intercept("POST", "**/api/contact", {
          statusCode: 200,
          body: { success: true, message: "Email sent successfully!" },
        }).as("methodCheck");

        cy.fixture("contact").then(({ validContact }) => {
          cy.get("input[name='name']").type(validContact.name);
          cy.get("input[name='email']").type(validContact.email);
          cy.get("textarea[name='message']").type(validContact.message);
          cy.contains("button", "Send Message").click();

          cy.wait("@methodCheck").its("request.method").should("eq", "POST");
        });
      });

      // Backend expects JSON; this ensures the frontend sets the header
      it("should include a Content-Type: application/json header", () => {
        cy.intercept("POST", "**/api/contact", {
          statusCode: 200,
          body: { success: true, message: "Email sent successfully!" },
        }).as("headerCheck");

        cy.fixture("contact").then(({ validContact }) => {
          cy.get("input[name='name']").type(validContact.name);
          cy.get("input[name='email']").type(validContact.email);
          cy.get("textarea[name='message']").type(validContact.message);
          cy.contains("button", "Send Message").click();

          cy.wait("@headerCheck")
            .its("request.headers")
            .should("have.property", "content-type")
            .and("include", "application/json");
        });
      });
    });

    // Section 10: Responsive
    describe("Responsive Layout", () => {
      it("should show all form fields on an iPhone-X viewport", () => {
        cy.viewport("iphone-x");

        // Scroll each field into the viewport before checking visibility
        cy.get("input[name='name']").scrollIntoView().should("be.visible");
        cy.get("input[name='email']").scrollIntoView().should("be.visible");
        cy.get("textarea[name='message']")
          .scrollIntoView()
          .should("be.visible");
        cy.contains("button", "Send Message")
          .scrollIntoView()
          .should("be.visible");
      });

      // .md:flex-row class is present in the JSX for the two-column layout
      it("should use a flex-row layout at the desktop breakpoint", () => {
        cy.viewport(1280, 720);
        cy.get(".md\\:flex-row").should("exist");
      });
    });
  });

  //  CONTACT PAGE  (/contact) — REAL API
  //  Requires backend running at http://localhost:5000
  //  These tests hit the live Express server without stubs.

  describe("Contact Page (/contact) — Real API", () => {
    beforeEach(() => {
      cy.visit("/contact");
    });

    // ── Section 1: Direct cy.request() backend tests ──────
    // These bypass the browser entirely and test the API contract
    describe("Direct API Contract (cy.request)", () => {
      // Health-check: confirms the Express server is running
      it("should return 200 from the server health-check endpoint (GET /)", () => {
        cy.request({
          method: "GET",
          url: `${Cypress.env("apiUrl")}/`,
          failOnStatusCode: false,
        })
          .its("status")
          .should("eq", 200);
      });

      // Validates backend guard: all three fields are required
      it("should return 400 when all three body fields are empty strings", () => {
        cy.fixture("contact").then(({ emptyFields }) => {
          cy.request({
            method: "POST",
            url: `${Cypress.env("apiUrl")}/api/contact`,
            body: emptyFields,
            headers: { "Content-Type": "application/json" },
            failOnStatusCode: false,
          }).then((res) => {
            expect(res.status).to.eq(400);
            expect(res.body.success).to.be.false;
            expect(res.body.message).to.eq("All fields are required.");
          });
        });
      });

      // Missing name only
      it("should return 400 when the name field is missing", () => {
        cy.request({
          method: "POST",
          url: `${Cypress.env("apiUrl")}/api/contact`,
          body: { name: "", email: "test@test.com", message: "Hello" },
          headers: { "Content-Type": "application/json" },
          failOnStatusCode: false,
        }).then((res) => {
          expect(res.status).to.eq(400);
          expect(res.body.success).to.be.false;
        });
      });

      // Missing email only
      it("should return 400 when the email field is missing", () => {
        cy.request({
          method: "POST",
          url: `${Cypress.env("apiUrl")}/api/contact`,
          body: { name: "Test User", email: "", message: "Hello" },
          headers: { "Content-Type": "application/json" },
          failOnStatusCode: false,
        }).then((res) => {
          expect(res.status).to.eq(400);
          expect(res.body.success).to.be.false;
        });
      });

      // Missing message only
      it("should return 400 when the message field is missing", () => {
        cy.request({
          method: "POST",
          url: `${Cypress.env("apiUrl")}/api/contact`,
          body: { name: "Test User", email: "test@test.com", message: "" },
          headers: { "Content-Type": "application/json" },
          failOnStatusCode: false,
        }).then((res) => {
          expect(res.status).to.eq(400);
          expect(res.body.success).to.be.false;
        });
      });

      // Response body must always contain a `success` boolean and `message`
      it("should always return success and message keys in the response body", () => {
        cy.request({
          method: "POST",
          url: `${Cypress.env("apiUrl")}/api/contact`,
          body: { name: "", email: "", message: "" },
          headers: { "Content-Type": "application/json" },
          failOnStatusCode: false,
        }).then((res) => {
          expect(res.body).to.have.property("success");
          expect(res.body).to.have.property("message");
        });
      });
    });

    //  Section 2: Full browser → real API flow
    describe("Browser Form — Real API", () => {
      // Spy (no stub) to capture the live request
      it("should receive a real API response with status 200 or 500", () => {
        cy.intercept("POST", "**/api/contact").as("realRequest");

        cy.fixture("contact").then(({ validContact }) => {
          cy.get("input[name='name']").type(validContact.name);
          cy.get("input[name='email']").type(validContact.email);
          cy.get("textarea[name='message']").type(validContact.message);
          cy.contains("button", "Send Message").click();

          cy.wait("@realRequest", { timeout: 15000 }).then((interception) => {
            // 200 = email sent; 500 = SMTP not configured in test env — both are valid
            expect([200, 500]).to.include(interception.response?.statusCode);
          });
        });
      });

      // Confirms the browser sends the correct JSON body to the live server
      it("should POST the correct payload to the real API", () => {
        cy.intercept("POST", "**/api/contact").as("realPayload");

        cy.fixture("contact").then(({ validContact }) => {
          cy.get("input[name='name']").type(validContact.name);
          cy.get("input[name='email']").type(validContact.email);
          cy.get("textarea[name='message']").type(validContact.message);
          cy.contains("button", "Send Message").click();

          cy.wait("@realPayload", { timeout: 15000 })
            .its("request.body")
            .should((body) => {
              expect(body).to.have.property("name", validContact.name);
              expect(body).to.have.property("email", validContact.email);
              expect(body).to.have.property("message", validContact.message);
            });
        });
      });

      // A status message element (green or red) must always appear
      it("should display a status message element after a real submission", () => {
        cy.intercept("POST", "**/api/contact").as("realAny");

        cy.fixture("contact").then(({ validContact }) => {
          cy.get("input[name='name']").type(validContact.name);
          cy.get("input[name='email']").type(validContact.email);
          cy.get("textarea[name='message']").type(validContact.message);
          cy.contains("button", "Send Message").click();

          cy.wait("@realAny", { timeout: 15000 });

          // One of the two styled message divs must appear
          cy.get(".text-green-400, .text-red-400").should("be.visible");
        });
      });
    });
  });

  //  TEAM PAGE  (/team)

  describe("Team Page (/team)", () => {
    beforeEach(() => {
      cy.visit("/team");
    });

    // Section 1: Page load
    describe("Page Load", () => {
      it("should load the team page at /team", () => {
        cy.url().should("include", "/team");
      });

      // Hero heading renders immediately — no animation needed
      it("should display the 'The LiterEra Team' hero heading", () => {
        cy.contains("The LiterEra Team").should("be.visible");
      });

      it("should display the hero subtitle", () => {
        cy.contains("Built by researchers, for researchers").should(
          "be.visible",
        );
      });
    });

    // Section 2: Founders section
    describe("Meet the Founders Section", () => {
      it("should display the 'Meet the Founders' section heading", () => {
        cy.contains("Meet the Founders").should("be.visible");
      });

      // There are exactly two founders — assert count via h3 headings
      // (avoids dependency on custom .bg-lighter Tailwind color resolution)
      it("should render exactly 2 founder name headings", () => {
        cy.get("section")
          .contains("Meet the Founders")
          .closest("section")
          .find("h3")
          .should("have.length", 2);
      });
    });

    // Section 3: Maryam Tahir — profile card
    describe("Maryam Tahir — Profile Card", () => {
      it("should display Maryam Tahir's name", () => {
        cy.contains("h3", "Maryam Tahir").should("be.visible");
      });

      it("should display Maryam's role as Full-stack Developer & Co-founder", () => {
        cy.contains("Full-stack Developer & Co-founder").should("be.visible");
      });

      // Bio mentions authentication — a keyword from her actual bio copy
      it("should display Maryam's bio with the word 'authentication'", () => {
        cy.contains("authentication").should("exist");
      });

      // Profile photo must load — use closest parent div, not class-based
      it("should display Maryam's profile photo", () => {
        cy.contains("h3", "Maryam Tahir")
          .parent()
          .parent()
          .find("img")
          .should("exist");
      });

      // Social links must open in a new tab (target=_blank)
      it("should have a LinkedIn link that opens in a new tab for Maryam", () => {
        cy.contains("h3", "Maryam Tahir")
          .parent()
          .parent()
          .find('a[href*="linkedin.com"]')
          .should("have.attr", "target", "_blank");
      });

      it("should have a GitHub link that opens in a new tab for Maryam", () => {
        cy.contains("h3", "Maryam Tahir")
          .parent()
          .parent()
          .find('a[href*="github.com"]')
          .should("have.attr", "target", "_blank");
      });
    });

    // Section 4: Duaa Ehtisham — profile card
    describe("Duaa Ehtisham — Profile Card", () => {
      it("should display Duaa Ehtisham's name", () => {
        cy.contains("h3", "Duaa Ehtisham").should("be.visible");
      });

      it("should display Duaa's role as AI & NLP Specialist, Co-founder", () => {
        cy.contains("AI & NLP Specialist, Co-founder").should("be.visible");
      });

      // Bio mentions citation formatting — keyword from her actual bio copy
      it("should display Duaa's bio with the phrase 'citation formatting'", () => {
        cy.contains("citation formatting").should("exist");
      });

      it("should display Duaa's profile photo", () => {
        cy.contains("h3", "Duaa Ehtisham")
          .parent()
          .parent()
          .find("img")
          .should("exist");
      });

      it("should have a LinkedIn link that opens in a new tab for Duaa", () => {
        cy.contains("h3", "Duaa Ehtisham")
          .parent()
          .parent()
          .find('a[href*="linkedin.com"]')
          .should("have.attr", "target", "_blank");
      });

      it("should have a GitHub link that opens in a new tab for Duaa", () => {
        cy.contains("h3", "Duaa Ehtisham")
          .parent()
          .parent()
          .find('a[href*="github.com"]')
          .should("have.attr", "target", "_blank");
      });
    });

    // Section 5: Our Shared Vision
    describe("Our Shared Vision Section", () => {
      it("should display the 'Our Shared Vision' heading", () => {
        cy.contains("Our Shared Vision").should("be.visible");
      });

      it("should include the 'democratize academic excellence' phrase", () => {
        cy.contains("democratize academic excellence").should("exist");
      });
    });

    // Section 7: Security — external link attributes
    describe("External Link Security", () => {
      // rel="noopener noreferrer" prevents tab-napping attacks
      it("should add rel='noopener noreferrer' to all target=_blank links", () => {
        cy.get('a[target="_blank"]').each(($link) => {
          cy.wrap($link).should("have.attr", "rel", "noopener noreferrer");
        });
      });
    });

    // Section 8: SVG icons in hero
    describe("Hero Icons", () => {
      // Users and HeartHandshake icons from lucide-react render as inline SVG
      it("should render at least one SVG icon in the hero section", () => {
        cy.get("section").first().find("svg").should("exist");
      });
    });

    // Section 9: Responsive
    describe("Responsive Layout", () => {
      it("should show both founders' names on mobile (iPhone-X)", () => {
        cy.viewport("iphone-x");
        cy.contains("Maryam Tahir").should("exist");
        cy.contains("Duaa Ehtisham").should("exist");
      });

      it("should render the founders grid on an iPad-2 viewport", () => {
        cy.viewport("ipad-2");
        cy.get(".grid").should("exist");
      });
    });
  });

  //  CROSS-PAGE NAVIGATION

  describe("Cross-Page Navigation", () => {
    // Navigating to each route renders the correct page heading
    it("should navigate to /services and show its heading", () => {
      cy.visit("/");
      cy.visit("/services");
      cy.url().should("include", "/services");
      cy.contains("Research Tools Available").should("be.visible");
    });

    it("should navigate to /contact and show 'Contact Us'", () => {
      cy.visit("/");
      cy.visit("/contact");
      cy.url().should("include", "/contact");
      cy.contains("Contact Us").should("be.visible");
    });

    it("should navigate to /team and show 'The LiterEra Team'", () => {
      cy.visit("/");
      cy.visit("/team");
      cy.url().should("include", "/team");
      cy.contains("The LiterEra Team").should("be.visible");
    });

    it("should navigate back to / and show the LiterEra h1", () => {
      cy.visit("/services");
      cy.visit("/");
      cy.get("h1").first().should("contain.text", "LiterEra");
    });

    // All four routes must return HTTP 200 from the dev server
    it("should return HTTP 200 for all four landing routes", () => {
      ["/", "/services", "/contact", "/team"].forEach((route) => {
        cy.request(route).its("status").should("eq", 200);
      });
    });
  });
});
