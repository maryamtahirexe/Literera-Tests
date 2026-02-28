/// <reference types="cypress" />

// ─── CITATION HANDLER PAGE TESTS ─────────────────────────────────────────────
// Route:  /dashboard/citation  (protected by PrivateRoute)
//
// API endpoints (from citationSlice.js via axios API instance → localhost:5000):
//   POST /api/citation/detect   → { detectedStyle, inputType }
//   POST /api/citation/convert  → { citations[], failed[], style, message }
//
// Redux state driven by citationSlice reducers — tests stub HTTP only,
// all UI changes are the result of real Redux state transitions.

const TOKEN = "dummy-test-token-12345";

// ── Sample inputs ─────────────────────────────────────────────────────────────
const SAMPLE_APA =
  "Smith, J. A., & Jones, B. (2021). Deep learning in healthcare. Nature Medicine, 15(3), 45-67.";
const SAMPLE_MLA =
  'Smith, John, and Bob Jones. "Deep Learning in Healthcare." Nature Medicine, vol. 15, no. 3, 2021, pp. 45-67.';
const SAMPLE_DOI = "https://doi.org/10.1038/s41591-021-01234-5";

// ── Mock API response bodies ──────────────────────────────────────────────────
const DETECT_APA     = { detectedStyle: "APA",     inputType: "text" };
const DETECT_MLA     = { detectedStyle: "MLA",     inputType: "text" };
const DETECT_LINKS   = { detectedStyle: "LINKS",   inputType: "links" };
const DETECT_UNKNOWN = { detectedStyle: "UNKNOWN", inputType: "text" };

const CONVERTED_TEXT = {
  citations: [
    {
      source: "pasted text",
      title: "pasted text",
      formatted:
        "Smith, J. A., & Jones, B. (2021). Deep learning in healthcare. Nature Medicine, 15(3), 45–67.",
    },
  ],
  failed: [],
  style: "APA",
  message: "Converted successfully.",
};

const CONVERTED_LINK = {
  citations: [
    {
      source: SAMPLE_DOI,
      title: "Deep Learning in Healthcare",
      authors: [
        { given: "John", family: "Smith" },
        { given: "Bob",  family: "Jones" },
      ],
      year: 2021,
      journal: "Nature Medicine",
      doi: "10.1038/s41591-021-01234-5",
      formatted:
        "Smith, J. A., & Jones, B. (2021). Deep learning in healthcare. Nature Medicine, 15(3), 45–67.",
    },
  ],
  failed: [],
  style: "APA",
  message: "Converted successfully.",
};

// ── Helpers ───────────────────────────────────────────────────────────────────
const visitCitation = () => {
  cy.intercept("GET", "**/api/history**", { statusCode: 200, body: [] });
  cy.visit("/dashboard/citation", {
    onBeforeLoad(win) {
      win.localStorage.setItem(
        "token",
        JSON.stringify({ user: { _id: "user1" }, token: TOKEN })
      );
    },
  });
  cy.setCookie("token", TOKEN);
};

// Stub detect + type text, then wait for detect to resolve
const typeAndDetect = (text, detectBody) => {
  cy.intercept("POST", "**/api/citation/detect**", {
    statusCode: 200,
    body: detectBody,
  }).as("detect");
  cy.get("textarea").clear().type(text);
  cy.wait("@detect");
};


// ─────────────────────────────────────────────────────────────────────────────

describe("Citation Handler Page Tests", () => {
  beforeEach(() => {
    visitCitation();
  });

  afterEach(() => {
    cy.clearCookies();
    cy.clearLocalStorage();
  });

  // ─── Layout & Rendering ────────────────────────────────────────────────────

  it("renders the profile icon button", () => {
    cy.get('button[title="Go to Profile"]').should("be.visible");
  });

  it("renders the 'Paste Your Text Here' section heading", () => {
    cy.contains("Paste Your Text Here").should("be.visible");
  });

  it("renders the textarea for citation input", () => {
    cy.get("textarea").should("be.visible");
  });

  it("renders the correct placeholder text in the textarea", () => {
    cy.get("textarea").should(
      "have.attr",
      "placeholder",
      "Paste a citation (APA, MLA, IEEE, Chicago) or paste article links / DOIs..."
    );
  });

  it("renders the word count starting at 0 / 500", () => {
    cy.contains("Words: 0 / 500").should("be.visible");
  });

  it("renders the 'Your Citation Style' section heading", () => {
    cy.contains("Your Citation Style").should("be.visible");
  });

  it("renders the empty-state prompt in the style box before any input", () => {
    cy.contains("Paste a citation or link above to detect").should("be.visible");
  });

  it("renders the 'Switch To A New Citation Style?' section heading", () => {
    cy.contains("Switch To A New Citation Style?").should("be.visible");
  });

  it("renders all four citation style radio buttons", () => {
    ["APA", "MLA", "IEEE", "Chicago"].forEach((style) => {
      cy.get(`input[type="radio"][value="${style}"]`).should("exist");
    });
  });

  it("renders labels for all four citation styles", () => {
    ["APA", "MLA", "IEEE", "Chicago"].forEach((style) => {
      cy.contains(style).should("be.visible");
    });
  });

  it("APA is selected by default", () => {
    cy.get('input[type="radio"][value="APA"]').should("be.checked");
  });

  it("MLA, IEEE, Chicago are not checked by default", () => {
    ["MLA", "IEEE", "Chicago"].forEach((s) => {
      cy.get(`input[type="radio"][value="${s}"]`).should("not.be.checked");
    });
  });

  it("renders the Submit button", () => {
    cy.contains("Submit").should("be.visible");
  });

  it("renders the 'Your New Citation' results section heading", () => {
    cy.contains("Your New Citation").scrollIntoView().should("be.visible");
  });

  it("renders the empty results state message before any submission", () => {
    cy.contains("Your converted citation will appear here").scrollIntoView().should("be.visible");
  });

  // ─── Navigation ───────────────────────────────────────────────────────────

  it("navigates to /dashboard/profile when profile icon is clicked", () => {
    cy.get('button[title="Go to Profile"]').click();
    cy.url().should("include", "/dashboard/profile");
  });

  // ─── Textarea Interaction ─────────────────────────────────────────────────

  it("allows typing in the textarea", () => {
    cy.get("textarea").type("Hello world").should("have.value", "Hello world");
  });

  it("updates word count as user types", () => {
    // Stub detect so debounce doesn't interfere
    cy.intercept("POST", "**/api/citation/detect**", { body: DETECT_APA });
    cy.get("textarea").type("one two three");
    cy.contains("Words: 3 / 500").should("be.visible");
  });

  it("clears textarea and resets word count to 0", () => {
    cy.get("textarea").type("some text").clear();
    cy.contains("Words: 0 / 500").should("be.visible");
  });

  it("shows error when word count exceeds 500", () => {
    const fiveHundredWords = Array(500).fill("word").join(" ");
    cy.intercept("POST", "**/api/citation/detect**", { body: DETECT_APA });
    cy.get("textarea").invoke("val", fiveHundredWords).trigger("input");
    cy.get("textarea").type(" extra");
    // Error block is at top of the main container — scroll to it
    cy.contains("Maximum word limit (500) reached.").scrollIntoView().should("be.visible");
  });

  it("shows AlertCircle icon with the word limit error", () => {
    const fiveHundredWords = Array(500).fill("word").join(" ");
    cy.get("textarea").invoke("val", fiveHundredWords).trigger("input");
    cy.get("textarea").type(" extra");
    cy.contains("Maximum word limit (500) reached.");
    cy.get("svg").should("exist");
  });

  it("resets the style box to empty state when textarea is cleared", () => {
    typeAndDetect(SAMPLE_APA, DETECT_APA);
    cy.contains("APA").should("be.visible");
    cy.get("textarea").clear();
    cy.contains("Paste a citation or link above to detect").should("be.visible");
  });

  // ─── Style Detection (debounced 800ms via /api/citation/detect) ───────────

  it("shows 'Detecting...' while detect API call is in flight", () => {
    cy.intercept("POST", "**/api/citation/detect**", (req) => {
      req.reply({ statusCode: 200, body: DETECT_APA, delay: 1200 });
    }).as("slowDetect");

    cy.get("textarea").type(SAMPLE_APA);
    // After the 800ms debounce fires, the request is in flight
    cy.wait(900);
    cy.contains("Detecting...").should("be.visible");
  });

  it("displays detected 'APA' style after detect API resolves", () => {
    typeAndDetect(SAMPLE_APA, DETECT_APA);
    cy.contains("APA").should("be.visible");
  });

  it("displays detected 'MLA' style after detect API resolves", () => {
    typeAndDetect(SAMPLE_MLA, DETECT_MLA);
    cy.contains("MLA").should("be.visible");
  });

  it("shows 'Link(s) Detected' when detectedStyle is LINKS", () => {
    typeAndDetect(SAMPLE_DOI, DETECT_LINKS);
    cy.contains("Link(s) Detected").should("be.visible");
  });

  it("shows 'Unknown Style' when detectedStyle is UNKNOWN", () => {
    typeAndDetect("some random unrecognised blurb", DETECT_UNKNOWN);
    cy.contains("Unknown Style").should("be.visible");
  });

  it("shows 'Unknown Style' when detect API call is rejected (network error)", () => {
    cy.intercept("POST", "**/api/citation/detect**", { forceNetworkError: true }).as("detectFail");
    cy.get("textarea").type("some text here to trigger detection");
    cy.wait("@detectFail");
    // citationSlice.rejected sets detectedStyle = "UNKNOWN"
    cy.contains("Unknown Style").should("be.visible");
  });

  // ─── Style Selection (radio buttons) ─────────────────────────────────────

  it("selecting MLA checks MLA and unchecks APA", () => {
    cy.get('input[type="radio"][value="MLA"]').click();
    cy.get('input[type="radio"][value="MLA"]').should("be.checked");
    cy.get('input[type="radio"][value="APA"]').should("not.be.checked");
  });

  it("selecting IEEE checks IEEE", () => {
    cy.get('input[type="radio"][value="IEEE"]').click();
    cy.get('input[type="radio"][value="IEEE"]').should("be.checked");
  });

  it("selecting Chicago checks Chicago", () => {
    cy.get('input[type="radio"][value="Chicago"]').click();
    cy.get('input[type="radio"][value="Chicago"]').should("be.checked");
  });

  it("only one radio button is checked at a time", () => {
    cy.get('input[type="radio"][value="MLA"]').click();
    cy.get('input[type="radio"]:checked').should("have.length", 1);
    cy.get('input[type="radio"][value="IEEE"]').click();
    cy.get('input[type="radio"]:checked').should("have.length", 1);
  });

  // ─── Validation ───────────────────────────────────────────────────────────

  it("shows error when Submit is clicked with empty textarea", () => {
    cy.contains("Submit").click();
    cy.contains("Please paste some text before submitting.").scrollIntoView().should("be.visible");
  });

  it("shows error when Submit is clicked with whitespace-only text", () => {
    cy.get("textarea").type("     ");
    cy.contains("Submit").click();
    cy.contains("Please paste some text before submitting.").scrollIntoView().should("be.visible");
  });

  it("shows AlertCircle icon alongside validation error", () => {
    cy.contains("Submit").click();
    cy.get("svg").should("exist");
  });

  it("validation error clears when user starts typing after an empty submit", () => {
    cy.contains("Submit").click();
    cy.contains("Please paste some text before submitting.").scrollIntoView().should("be.visible");
    cy.get("textarea").type("A");
    cy.contains("Please paste some text before submitting.").should("not.exist");
  });

  // ─── Loading State During Conversion ─────────────────────────────────────

  it("shows loading spinner during conversion API call", () => {
    cy.intercept("POST", "**/api/citation/convert**", (req) => {
      req.reply({ statusCode: 200, body: CONVERTED_TEXT, delay: 800 });
    }).as("slowConvert");

    cy.get("textarea").type(SAMPLE_APA);
    cy.contains("Submit").click();
    cy.get(".animate-spin").should("exist");
  });

  it("shows 'Converting your citation...' for text input type during loading", () => {
    // inputType will be null (no detect ran) so falls through to "Converting..."
    cy.intercept("POST", "**/api/citation/convert**", (req) => {
      req.reply({ statusCode: 200, body: CONVERTED_TEXT, delay: 800 });
    }).as("slowConvert");

    cy.get("textarea").type(SAMPLE_APA);
    cy.contains("Submit").click();
    cy.contains("Converting your citation...").should("be.visible");
  });

  it("shows 'Fetching article data...' when inputType is links during loading", () => {
    // Detect first so Redux knows inputType = "links"
    typeAndDetect(SAMPLE_DOI, DETECT_LINKS);

    cy.intercept("POST", "**/api/citation/convert**", (req) => {
      req.reply({ statusCode: 200, body: CONVERTED_LINK, delay: 800 });
    }).as("slowConvert");

    cy.contains("Submit").click();
    cy.contains("Fetching article data...").should("be.visible");
  });

  // ─── Successful Conversion (pasted text) ──────────────────────────────────

  it("displays the converted citation text after successful API call", () => {
    cy.intercept("POST", "**/api/citation/convert**", {
      statusCode: 200, body: CONVERTED_TEXT,
    }).as("convert");

    cy.get("textarea").type(SAMPLE_APA);
    cy.contains("Submit").click();
    cy.wait("@convert");

    cy.contains(CONVERTED_TEXT.citations[0].formatted).should("be.visible");
  });

  it("shows 'Converted Citation' label for pasted-text results", () => {
    cy.intercept("POST", "**/api/citation/convert**", {
      statusCode: 200, body: CONVERTED_TEXT,
    }).as("convert");

    cy.get("textarea").type(SAMPLE_APA);
    cy.contains("Submit").click();
    cy.wait("@convert");

    cy.contains("Converted Citation").should("be.visible");
  });

  it("does NOT show paper title when source is 'pasted text'", () => {
    cy.intercept("POST", "**/api/citation/convert**", {
      statusCode: 200, body: CONVERTED_TEXT,
    }).as("convert");

    cy.get("textarea").type(SAMPLE_APA);
    cy.contains("Submit").click();
    cy.wait("@convert");

    // title === "pasted text" so it should NOT render as a heading
    cy.contains("pasted text").should("not.exist");
  });

  it("empty results message disappears after successful conversion", () => {
    cy.intercept("POST", "**/api/citation/convert**", {
      statusCode: 200, body: CONVERTED_TEXT,
    }).as("convert");

    cy.get("textarea").type(SAMPLE_APA);
    cy.contains("Submit").click();
    cy.wait("@convert");

    cy.contains("Your converted citation will appear here").should("not.exist");
  });

  it("sends selected style in the request body", () => {
    cy.intercept("POST", "**/api/citation/convert**", (req) => {
      expect(req.body.style).to.equal("MLA");
      req.reply({ statusCode: 200, body: CONVERTED_TEXT });
    }).as("convert");

    cy.get("textarea").type(SAMPLE_APA);
    cy.get('input[type="radio"][value="MLA"]').click();
    cy.contains("Submit").click();
    cy.wait("@convert");
  });

  it("renders multiple converted citations when API returns multiple", () => {
    const multiBody = {
      citations: [
        { source: "pasted text", title: "pasted text", formatted: "First formatted citation." },
        { source: "pasted text", title: "pasted text", formatted: "Second formatted citation." },
      ],
      failed: [], style: "APA", message: "",
    };

    cy.intercept("POST", "**/api/citation/convert**", {
      statusCode: 200, body: multiBody,
    }).as("convert");

    cy.get("textarea").type(SAMPLE_APA);
    cy.contains("Submit").click();
    cy.wait("@convert");

    cy.contains("First formatted citation.").scrollIntoView().should("be.visible");
    cy.contains("Second formatted citation.").scrollIntoView().should("be.visible");
  });

  // ─── Successful Conversion (from link / DOI) ──────────────────────────────

  it("shows 'Formatted Citation' label for link-based results", () => {
    cy.intercept("POST", "**/api/citation/convert**", {
      statusCode: 200, body: CONVERTED_LINK,
    }).as("convert");

    cy.get("textarea").type(SAMPLE_DOI);
    cy.contains("Submit").click();
    cy.wait("@convert");

    cy.contains("Formatted Citation").scrollIntoView().should("be.visible");
  });

  it("renders paper title for link-based results", () => {
    cy.intercept("POST", "**/api/citation/convert**", {
      statusCode: 200, body: CONVERTED_LINK,
    }).as("convert");

    cy.get("textarea").type(SAMPLE_DOI);
    cy.contains("Submit").click();
    cy.wait("@convert");

    cy.contains("Deep Learning in Healthcare").should("be.visible");
  });

  it("renders authors for link-based results", () => {
    cy.intercept("POST", "**/api/citation/convert**", {
      statusCode: 200, body: CONVERTED_LINK,
    }).as("convert");

    cy.get("textarea").type(SAMPLE_DOI);
    cy.contains("Submit").click();
    cy.wait("@convert");

    cy.contains("John Smith").should("be.visible");
    cy.contains("Bob Jones").should("be.visible");
  });

  it("renders year for link-based results", () => {
    cy.intercept("POST", "**/api/citation/convert**", {
      statusCode: 200, body: CONVERTED_LINK,
    }).as("convert");

    cy.get("textarea").type(SAMPLE_DOI);
    cy.contains("Submit").click();
    cy.wait("@convert");

    cy.contains("2021").should("be.visible");
  });

  it("renders journal for link-based results", () => {
    cy.intercept("POST", "**/api/citation/convert**", {
      statusCode: 200, body: CONVERTED_LINK,
    }).as("convert");

    cy.get("textarea").type(SAMPLE_DOI);
    cy.contains("Submit").click();
    cy.wait("@convert");

    cy.contains("Nature Medicine").should("be.visible");
  });

  it("renders a clickable DOI link that opens in a new tab", () => {
    cy.intercept("POST", "**/api/citation/convert**", {
      statusCode: 200, body: CONVERTED_LINK,
    }).as("convert");

    cy.get("textarea").type(SAMPLE_DOI);
    cy.contains("Submit").click();
    cy.wait("@convert");

    cy.get(`a[href="https://doi.org/10.1038/s41591-021-01234-5"]`)
      .should("exist")
      .should("have.attr", "target", "_blank");
  });

  // ─── Partial Success ──────────────────────────────────────────────────────

  it("shows partial success message when some links fail", () => {
    const partialBody = {
      citations: [CONVERTED_LINK.citations[0]],
      failed: [{ source: "https://bad-doi.com", reason: "Could not resolve DOI" }],
      style: "APA",
      message: "1 of 2 links processed successfully.",
    };

    cy.intercept("POST", "**/api/citation/convert**", {
      statusCode: 200, body: partialBody,
    }).as("convert");

    cy.get("textarea").type(SAMPLE_DOI);
    cy.contains("Submit").click();
    cy.wait("@convert");

    // isPartialSuccess = true because citations.length > 0 AND failed.length > 0
    cy.contains("1 of 2 links processed successfully.").should("be.visible");
  });

  it("shows 'Could not resolve:' section with failed link details", () => {
    const failBody = {
      citations: [],
      failed: [
        { source: "https://bad-link.com/paper", reason: "Could not resolve DOI" },
      ],
      style: "APA",
      message: "No links resolved.",
    };

    cy.intercept("POST", "**/api/citation/convert**", {
      statusCode: 200, body: failBody,
    }).as("convert");

    cy.get("textarea").type("https://bad-link.com/paper");
    cy.contains("Submit").click();
    cy.wait("@convert");

    cy.contains("Could not resolve:").should("be.visible");
    cy.contains("Could not resolve DOI").should("be.visible");
  });

  // ─── API Error Handling ───────────────────────────────────────────────────

  it("shows API error message when conversion is rejected (4xx)", () => {
    cy.intercept("POST", "**/api/citation/convert**", {
      statusCode: 400,
      body: { message: "Invalid citation format" },
    }).as("failConvert");

    cy.get("textarea").type(SAMPLE_APA);
    cy.contains("Submit").click();
    cy.wait("@failConvert");

    // citationSlice.rejected sets state.error = { message }
    cy.contains("Invalid citation format").should("be.visible");
  });

  it("shows API error message when server returns 500", () => {
    cy.intercept("POST", "**/api/citation/convert**", {
      statusCode: 500,
      body: { message: "Internal server error" },
    }).as("serverError");

    cy.get("textarea").type(SAMPLE_APA);
    cy.contains("Submit").click();
    cy.wait("@serverError");

    cy.contains("Internal server error").should("be.visible");
  });

  it("shows fallback error 'Conversion failed.' on network error", () => {
    cy.intercept("POST", "**/api/citation/convert**", {
      forceNetworkError: true,
    }).as("netError");

    cy.get("textarea").type(SAMPLE_APA);
    cy.contains("Submit").click();

    // rejectWithValue gets no response → message = "Conversion failed."
    cy.contains("Conversion failed.").should("be.visible");
  });

  it("shows AlertCircle icon inside the API error block", () => {
    cy.intercept("POST", "**/api/citation/convert**", {
      statusCode: 400,
      body: { message: "Bad request" },
    }).as("failConvert");

    cy.get("textarea").type(SAMPLE_APA);
    cy.contains("Submit").click();
    cy.wait("@failConvert");

    cy.get("svg").should("exist");
  });

  it("clears previous results and errors on a new submission", () => {
    // First submit fails
    cy.intercept("POST", "**/api/citation/convert**", {
      statusCode: 400, body: { message: "Error on first try" },
    }).as("firstFail");

    cy.get("textarea").type(SAMPLE_APA);
    cy.contains("Submit").click();
    cy.wait("@firstFail");
    cy.contains("Error on first try").should("be.visible");

    // Second submit succeeds
    cy.intercept("POST", "**/api/citation/convert**", {
      statusCode: 200, body: CONVERTED_TEXT,
    }).as("secondSuccess");

    cy.contains("Submit").click();
    cy.wait("@secondSuccess");

    cy.contains("Error on first try").should("not.exist");
    cy.contains(CONVERTED_TEXT.citations[0].formatted).should("be.visible");
  });
});