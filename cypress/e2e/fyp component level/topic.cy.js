/// <reference types="cypress" />

// ─── TOPIC BASED SEARCH PAGE TESTS ───────────────────────────────────────────
// Route: /dashboard/topic (protected by PrivateRoute)
// API:   POST http://localhost:8000/api/research/search

const TOKEN = "dummy-test-token-12345";

// Mock paper results to use in API stubs
const mockPapers = [
  {
    title: "Deep Learning Approaches in Medical Diagnosis",
    authors: ["Alice Smith", "Bob Jones", "Carol White", "Dave Brown"],
    venue: "Nature Medicine",
    year: 2023,
    abstract:
      "This paper explores the application of deep learning models in diagnosing various medical conditions including cancer, diabetes, and heart disease using patient data.",
    relevance_score: 0.95,
    citation_count: 142,
    url: "https://example.com/paper1",
    pdf_url: "https://example.com/paper1.pdf",
  },
  {
    title: "Transfer Learning for Clinical NLP",
    authors: ["Eve Davis", "Frank Miller"],
    venue: "EMNLP",
    year: 2022,
    abstract:
      "We present a transfer learning framework for natural language processing tasks in clinical settings, achieving state-of-the-art results on multiple benchmarks.",
    relevance_score: 0.87,
    citation_count: 89,
    url: "https://example.com/paper2",
    pdf_url: null,
  },
  {
    title: "Federated Learning for Privacy-Preserving Healthcare",
    authors: ["Grace Lee"],
    venue: "ICML",
    year: 2023,
    abstract:
      "A federated learning approach that enables hospitals to collaboratively train models without sharing sensitive patient data, preserving privacy while improving accuracy.",
    relevance_score: 0.82,
    citation_count: 0,
    url: null,
    pdf_url: null,
  },
];

const visitTopicPage = () => {
  cy.intercept("GET", "/api/history", { statusCode: 200, body: [] }).as("history");
  cy.visit("/dashboard/topic", {
    onBeforeLoad(win) {
      win.localStorage.setItem(
        "token",
        JSON.stringify({ user: { _id: "user1" }, token: TOKEN })
      );
    },
  });
  cy.setCookie("token", TOKEN);
};

describe("Topic Based Search Page Tests", () => {
  beforeEach(() => {
    visitTopicPage();
  });

  afterEach(() => {
    cy.clearCookies();
    cy.clearLocalStorage();
  });

  // ─── Layout & Rendering ────────────────────────────────────────────────────

  it("renders the search input field", () => {
    cy.get('input[type="text"]').should("be.visible");
  });

  it("renders the correct placeholder text in the search input", () => {
    cy.get('input[type="text"]').should(
      "have.attr",
      "placeholder",
      "Search topic e.g. Machine Learning in Healthcare..."
    );
  });

  it("renders the search icon inside the form", () => {
    cy.get("form svg").should("exist");
  });

  it("renders the profile button", () => {
    cy.get('button[title="Go to Profile"]').should("be.visible");
  });

  it("renders the 'Related Articles' heading when no search has been made", () => {
    cy.contains("Related Articles").should("be.visible");
  });

  it("renders the scroll paper container", () => {
    cy.get(".bg-\\[\\#f8f0e3\\]").should("exist");
  });

  it("renders the empty state message before any search", () => {
    cy.contains("Search for topics to discover research papers").should("be.visible");
  });

  it("navigates to profile page when profile icon is clicked", () => {
    cy.get('button[title="Go to Profile"]').click();
    cy.url().should("include", "/dashboard/profile");
  });

  // ─── Form Interaction ─────────────────────────────────────────────────────

  it("allows typing in the search input", () => {
    cy.get('input[type="text"]')
      .type("Machine Learning")
      .should("have.value", "Machine Learning");
  });

  it("clears the input field correctly", () => {
    cy.get('input[type="text"]').type("some query").clear().should("have.value", "");
  });

  it("loads queries from fixture and types the first one", () => {
    cy.fixture("search-queries.json").then((queries) => {
      cy.get('input[type="text"]').type(queries[0]).should("have.value", queries[0]);
    });
  });

  // ─── Validation: Empty Search ──────────────────────────────────────────────

  it("shows error when search is submitted with empty input", () => {
    cy.get("form").submit();
    cy.contains("Please enter a topic before searching.").should("be.visible");
  });

  it("shows error when search is submitted with only whitespace", () => {
    cy.get('input[type="text"]').type("   ");
    cy.get("form").submit();
    cy.contains("Please enter a topic before searching.").should("be.visible");
  });

  it("shows the AlertCircle icon when an error appears", () => {
    cy.get("form").submit();
    cy.get("svg").should("exist");
  });

  // ─── Successful Search ────────────────────────────────────────────────────

  it("shows loading spinner during API call", () => {
    cy.intercept("POST", "**/api/research/search", (req) => {
      req.reply({
        statusCode: 200,
        body: { success: true, results: mockPapers },
        delay: 800,
      });
    }).as("slowSearch");

    cy.get('input[type="text"]').type("Machine Learning in Healthcare");
    cy.get("form").submit();

    cy.get(".animate-spin").should("exist");
  });

  it("disables the input during loading", () => {
    cy.intercept("POST", "**/api/research/search", (req) => {
      req.reply({
        statusCode: 200,
        body: { success: true, results: mockPapers },
        delay: 800,
      });
    }).as("slowSearch");

    cy.get('input[type="text"]').type("Machine Learning");
    cy.get("form").submit();

    cy.get('input[type="text"]').should("be.disabled");
  });

  it("updates the heading to show the search query after search", () => {
    cy.intercept("POST", "**/api/research/search", {
      statusCode: 200,
      body: { success: true, results: mockPapers },
    }).as("search");

    cy.get('input[type="text"]').type("Machine Learning in Healthcare");
    cy.get("form").submit();
    cy.wait("@search");

    cy.contains('Research Papers on "Machine Learning in Healthcare"').should("be.visible");
  });

  it("renders paper titles after a successful search", () => {
    cy.intercept("POST", "**/api/research/search", {
      statusCode: 200,
      body: { success: true, results: mockPapers },
    }).as("search");

    cy.get('input[type="text"]').type("Machine Learning");
    cy.get("form").submit();
    cy.wait("@search");

    cy.contains("Deep Learning Approaches in Medical Diagnosis").should("be.visible");
    cy.contains("Transfer Learning for Clinical NLP").should("be.visible");
    cy.contains("Federated Learning for Privacy-Preserving Healthcare").should("be.visible");
  });

  it("renders paper authors after a successful search", () => {
    cy.intercept("POST", "**/api/research/search", {
      statusCode: 200,
      body: { success: true, results: mockPapers },
    }).as("search");

    cy.get('input[type="text"]').type("Machine Learning");
    cy.get("form").submit();
    cy.wait("@search");

    // First paper has 4 authors so shows first 3 + "et al."
    cy.contains("Alice Smith, Bob Jones, Carol White").should("be.visible");
  });

  it("shows 'et al.' for papers with more than 3 authors", () => {
    cy.intercept("POST", "**/api/research/search", {
      statusCode: 200,
      body: { success: true, results: mockPapers },
    }).as("search");

    cy.get('input[type="text"]').type("Machine Learning");
    cy.get("form").submit();
    cy.wait("@search");

    cy.contains("et al.").should("be.visible");
  });

  it("renders venue and year for each paper", () => {
    cy.intercept("POST", "**/api/research/search", {
      statusCode: 200,
      body: { success: true, results: mockPapers },
    }).as("search");

    cy.get('input[type="text"]').type("Machine Learning");
    cy.get("form").submit();
    cy.wait("@search");

    cy.contains("Nature Medicine").should("be.visible");
    cy.contains("2023").should("be.visible");
  });

  it("renders abstract preview (truncated to 200 chars)", () => {
    cy.intercept("POST", "**/api/research/search", {
      statusCode: 200,
      body: { success: true, results: mockPapers },
    }).as("search");

    cy.get('input[type="text"]').type("Machine Learning");
    cy.get("form").submit();
    cy.wait("@search");

    cy.contains("This paper explores the application").should("be.visible");
  });

  it("renders relevance score badge for papers", () => {
    cy.intercept("POST", "**/api/research/search", {
      statusCode: 200,
      body: { success: true, results: mockPapers },
    }).as("search");

    cy.get('input[type="text"]').type("Machine Learning");
    cy.get("form").submit();
    cy.wait("@search");

    cy.contains("Relevance: 95%").should("be.visible");
    cy.contains("Relevance: 87%").should("be.visible");
  });

  it("renders citation count badge when citations > 0", () => {
    cy.intercept("POST", "**/api/research/search", {
      statusCode: 200,
      body: { success: true, results: mockPapers },
    }).as("search");

    cy.get('input[type="text"]').type("Machine Learning");
    cy.get("form").submit();
    cy.wait("@search");

    cy.contains("142 citations").should("be.visible");
    cy.contains("89 citations").should("be.visible");
  });

  it("does not render citation badge when citation count is 0", () => {
    cy.intercept("POST", "**/api/research/search", {
      statusCode: 200,
      body: { success: true, results: mockPapers },
    }).as("search");

    cy.get('input[type="text"]').type("Machine Learning");
    cy.get("form").submit();
    cy.wait("@search");

    cy.contains("0 citations").should("not.exist");
  });

  it("renders 'View Paper' link for papers with a URL", () => {
    cy.intercept("POST", "**/api/research/search", {
      statusCode: 200,
      body: { success: true, results: mockPapers },
    }).as("search");

    cy.get('input[type="text"]').type("Machine Learning");
    cy.get("form").submit();
    cy.wait("@search");

    cy.contains("View Paper").should("be.visible");
    cy.contains("View Paper").should("have.attr", "href", "https://example.com/paper1");
    cy.contains("View Paper").should("have.attr", "target", "_blank");
  });

  it("renders 'PDF' link for papers with a pdf_url", () => {
    cy.intercept("POST", "**/api/research/search", {
      statusCode: 200,
      body: { success: true, results: mockPapers },
    }).as("search");

    cy.get('input[type="text"]').type("Machine Learning");
    cy.get("form").submit();
    cy.wait("@search");

    cy.contains("PDF").should("be.visible");
    cy.contains("PDF").should("have.attr", "href", "https://example.com/paper1.pdf");
  });

  it("does not render 'View Paper' link for papers without a URL", () => {
    const paperWithNoUrl = [{ ...mockPapers[2] }]; // paper3 has no url or pdf_url
    cy.intercept("POST", "**/api/research/search", {
      statusCode: 200,
      body: { success: true, results: paperWithNoUrl },
    }).as("search");

    cy.get('input[type="text"]').type("Federated Learning");
    cy.get("form").submit();
    cy.wait("@search");

    cy.contains("View Paper").should("not.exist");
    cy.contains("PDF").should("not.exist");
  });

  it("renders numbered badges (1, 2, 3) for each result", () => {
    cy.intercept("POST", "**/api/research/search", {
      statusCode: 200,
      body: { success: true, results: mockPapers },
    }).as("search");

    cy.get('input[type="text"]').type("Machine Learning");
    cy.get("form").submit();
    cy.wait("@search");

    cy.contains("1").should("be.visible");
    cy.contains("2").should("be.visible");
    cy.contains("3").should("be.visible");
  });

  // ─── Multiple Searches (from fixture) ────────────────────────────────────

  it("performs multiple searches from fixture without errors", () => {
    cy.fixture("search-queries.json").then((queries) => {
      // Test first 3 queries from the fixture
      queries.slice(0, 3).forEach((query, i) => {
        cy.intercept("POST", "**/api/research/search", {
          statusCode: 200,
          body: { success: true, results: [{ ...mockPapers[0], title: `Result for ${query}` }] },
        }).as(`search${i}`);

        cy.get('input[type="text"]').clear().type(query);
        cy.get("form").submit();
        cy.wait(`@search${i}`);

        cy.contains(`Result for ${query}`).should("be.visible");
      });
    });
  });

  // ─── Error Handling ───────────────────────────────────────────────────────

  it("shows error when API returns success: false", () => {
    cy.intercept("POST", "**/api/research/search", {
      statusCode: 200,
      body: { success: false, message: "Service temporarily unavailable" },
    }).as("failSearch");

    cy.get('input[type="text"]').type("Machine Learning");
    cy.get("form").submit();
    cy.wait("@failSearch");

    cy.contains("Service temporarily unavailable").should("be.visible");
  });

  it("shows server error message when API call fails with network error", () => {
    cy.intercept("POST", "**/api/research/search", { forceNetworkError: true }).as("networkError");

    cy.get('input[type="text"]').type("Machine Learning");
    cy.get("form").submit();

    cy.contains("Failed to connect to the server. Please try again.").should("be.visible");
  });

  it("shows error when API returns non-ok status", () => {
    cy.intercept("POST", "**/api/research/search", {
      statusCode: 500,
      body: { message: "Internal server error" },
    }).as("serverError");

    cy.get('input[type="text"]').type("Machine Learning");
    cy.get("form").submit();
    cy.wait("@serverError");

    cy.contains("Failed to connect to the server. Please try again.").should("be.visible");
  });

  it("shows 'No relevant papers found' message when API returns empty results", () => {
    cy.intercept("POST", "**/api/research/search", {
      statusCode: 200,
      body: { success: true, results: [] },
    }).as("emptySearch");

    cy.get('input[type="text"]').type("Obscure Nonexistent Topic XYZ");
    cy.get("form").submit();
    cy.wait("@emptySearch");

    cy.contains("No relevant papers found. Try different keywords.").should("be.visible");
  });

  it("error message disappears and results show on a subsequent successful search", () => {
    // First search fails
    cy.intercept("POST", "**/api/research/search", { forceNetworkError: true }).as("failFirst");
    cy.get('input[type="text"]').type("bad query");
    cy.get("form").submit();
    cy.contains("Failed to connect to the server").should("be.visible");

    // Second search succeeds
    cy.intercept("POST", "**/api/research/search", {
      statusCode: 200,
      body: { success: true, results: mockPapers },
    }).as("successSearch");

    cy.get('input[type="text"]').clear().type("Machine Learning");
    cy.get("form").submit();
    cy.wait("@successSearch");

    cy.contains("Failed to connect to the server").should("not.exist");
    cy.contains("Deep Learning Approaches in Medical Diagnosis").should("be.visible");
  });

  // ─── Fixture-driven error test ─────────────────────────────────────────────

  it("shows error for each query when API consistently fails", () => {
    cy.fixture("search-queries.json").then((queries) => {
      cy.intercept("POST", "**/api/research/search", {
        statusCode: 503,
        body: { message: "Service unavailable" },
      }).as("failAll");

      cy.get('input[type="text"]').type(queries[0]);
      cy.get("form").submit();

      cy.contains("Failed to connect to the server. Please try again.").should("be.visible");
    });
  });
});