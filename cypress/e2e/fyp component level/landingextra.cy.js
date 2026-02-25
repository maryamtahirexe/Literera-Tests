//  Pages / Components covered:
//    • Navbar        → shared Layout component
//    • Footer        → shared Layout component
//    • FAQ           → /faqs
//    • Terms         → /terms
//    • Privacy       → /privacy

beforeEach(() => {
  cy.document().then((doc) => {
    const style = doc.createElement("style");
    style.id = "__cypress_no_animations__";
    style.innerHTML = `
      *, *::before, *::after {
        animation-duration:  0ms !important;
        animation-delay:     0ms !important;
        transition-duration: 0ms !important;
        transition-delay:    0ms !important;
      }
    `;
    doc.head.appendChild(style);
  });
});

describe("LiterEra — Extra Pages", () => {

  //  NAVBAR  (rendered on every route via Layout)
 
  describe("Navbar", () => {
    beforeEach(() => {
      // Visit the root so the Layout (and therefore Navbar) renders
      cy.visit("/");
    });

    // Section 1: Brand / Logo 
    describe("Brand & Logo", () => {
      // Logo image must be present and have a non-empty alt attribute
      it("should render the logo image", () => {
        cy.get("nav").find('img[alt="Logo"]').should("exist");
      });

      // Brand text lives next to the logo
      it("should display the LiterEra brand name", () => {
        cy.get("nav").contains("LiterEra").should("be.visible");
      });
    });

    // Section 2: Desktop navigation links
    describe("Desktop Navigation Links", () => {
      // All four main nav links must exist in the desktop menu
      it("should render the Home nav link", () => {
        cy.get("nav").contains("a, [role='link']", "Home").should("exist");
      });

      it("should render the Services nav link", () => {
        cy.get("nav").contains("a, [role='link']", "Services").should("exist");
      });

      it("should render the Contact nav link", () => {
        cy.get("nav").contains("a, [role='link']", "Contact").should("exist");
      });

      it("should render the Team nav link", () => {
        cy.get("nav").contains("a, [role='link']", "Team").should("exist");
      });

      // Auth links
      it("should render the Sign In link", () => {
        cy.get("nav").contains("a", "Sign In").should("exist");
      });

      it("should render the Sign Up link", () => {
        cy.get("nav").contains("a", "Sign Up").should("exist");
      });
    });

    // Section 3: Desktop nav link routing 
    describe("Desktop Nav Link Routing", () => {
      // Each link navigates to the correct route without a full page reload
      it("clicking Services should navigate to /services", () => {
        cy.get("nav").contains("a", "Services").click();
        cy.url().should("include", "/services");
      });

      it("clicking Contact should navigate to /contact", () => {
        cy.get("nav").contains("a", "Contact").click();
        cy.url().should("include", "/contact");
      });

      it("clicking Team should navigate to /team", () => {
        cy.get("nav").contains("a", "Team").click();
        cy.url().should("include", "/team");
      });

      it("clicking Home should navigate to /", () => {
        cy.visit("/services");
        cy.get("nav").contains("a", "Home").click();
        cy.url().should("eq", Cypress.config("baseUrl") + "/");
      });

      it("clicking Sign In should navigate to /signin", () => {
        cy.get("nav").contains("a", "Sign In").click();
        cy.url().should("include", "/signin");
      });

      it("clicking Sign Up should navigate to /signup", () => {
        cy.visit("/");
        cy.get("nav").contains("a", "Sign Up").click();
        cy.url().should("include", "/signup");
      });
    });

    // Section 4: Active link styling
    describe("Active Link Styling", () => {
      // The NavLink for the current route gets the underline class
      it("should underline the Home link when on /", () => {
        cy.visit("/");
        cy.get("nav").contains("a", "Home").should("have.class", "underline");
      });

      it("should underline the Services link when on /services", () => {
        cy.visit("/services");
        cy.get("nav")
          .contains("a", "Services")
          .should("have.class", "underline");
      });

      it("should underline the Contact link when on /contact", () => {
        cy.visit("/contact");
        cy.get("nav")
          .contains("a", "Contact")
          .should("have.class", "underline");
      });

      it("should underline the Team link when on /team", () => {
        cy.visit("/team");
        cy.get("nav").contains("a", "Team").should("have.class", "underline");
      });
    });

    // Section 5: Mobile hamburger menu 
    describe("Mobile Hamburger Menu", () => {
      beforeEach(() => {
        cy.viewport("iphone-x");
      });

      // Hamburger button must be visible on narrow viewports
      it("should show the hamburger menu button on mobile", () => {
        cy.get("nav").find("button").should("be.visible");
      });

      // Desktop nav links should be hidden by default on mobile
      it("should hide the desktop nav links on mobile by default", () => {
        cy.get(".hidden.md\\:flex").should("exist");
      });

      // Clicking the button opens the mobile dropdown
      it("should open the mobile dropdown when hamburger is clicked", () => {
        cy.viewport("iphone-x");
        cy.visit("/");

        // Confirm dropdown is absent before clicking
        cy.get("nav .md\\:hidden.bg-light").should("not.exist");

        // Click the hamburger button
        cy.get("nav button").click();

        // The dropdown div should now be in the DOM and visible
        cy.get("nav .md\\:hidden.bg-light").should("exist");

        // Nav links inside the dropdown are visible
        cy.get("nav .md\\:hidden.bg-light").within(() => {
          cy.contains("Home").should("be.visible");
          cy.contains("Services").should("be.visible");
          cy.contains("Contact").should("be.visible");
          cy.contains("Team").should("be.visible");
        });
      });

      // Clicking a link in the dropdown closes the menu and navigates
      it("should close the mobile menu and navigate when a link is clicked", () => {
        cy.viewport("iphone-x");
        cy.visit("/");

        // Open the menu
        cy.get("nav button").click();
        cy.get("nav .md\\:hidden.bg-light").should("exist");

        // Click "Services" specifically from within the dropdown
        cy.get("nav .md\\:hidden.bg-light").contains("Services").click();

        // URL changes first — this gives React time to finish its re-render
        cy.url().should("include", "/services");

        // Now the dropdown should be gone (setMenuOpen(false) was called)
        cy.get("nav .md\\:hidden.bg-light").should("not.exist");
      });

      // The X icon should appear when the menu is open
      it("should show an X icon when the mobile menu is open", () => {
        cy.get("nav").find("button").click();
        // lucide X renders an svg; the button's child svg should change
        cy.get("nav").find("button").find("svg").should("exist");
      });

      // Mobile dropdown must also contain Sign In / Sign Up
      it("should show Sign In and Sign Up in the mobile menu", () => {
        cy.viewport("iphone-x");
        cy.visit("/");

        // Open the mobile dropdown
        cy.get("nav button").click();
        cy.get("nav .md\\:hidden.bg-light").should("exist");

        // Assert Sign In and Sign Up are visible *inside the dropdown*
        cy.get("nav .md\\:hidden.bg-light").within(() => {
          cy.contains("Sign In").should("be.visible");
          cy.contains("Sign Up").should("be.visible");
        });
      });
    });

    // Section 6: Sticky positioning 
    describe("Sticky Navbar", () => {
      // The nav must use the sticky class so it stays on scroll
      it("should have the sticky CSS class applied", () => {
        cy.get("nav").should("have.class", "sticky");
      });
    });
  });

  //  FOOTER  (rendered on every route via Layout)
 
  describe("Footer", () => {
    beforeEach(() => {
      cy.visit("/");
      // Scroll to the bottom so the footer is in view
      cy.scrollTo("bottom");
    });

    // Section 1: Brand column 
    describe("Brand Column", () => {
      it("should display the LiterEra brand name", () => {
        cy.get("footer").contains("LiterEra").should("exist");
      });

      it("should display the brand tagline", () => {
        cy.get("footer").contains("Igniting minds").should("exist");
      });
    });

    // Section 2: Social media links 
    describe("Social Media Links", () => {
      // Facebook link must exist and open externally
      it("should have a Facebook link with target=_blank", () => {
        cy.get("footer")
          .find('a[href*="facebook.com"]')
          .should("have.attr", "target", "_blank");
      });

      // Instagram link (active per the JSX)
      it("should have an Instagram link pointing to the LiterEra account", () => {
        cy.get("footer")
          .find('a[href*="instagram.com/literera_site"]')
          .should("exist");
      });

      // LinkedIn company page
      it("should have a LinkedIn link pointing to the company page", () => {
        cy.get("footer")
          .find('a[href*="linkedin.com/company"]')
          .should("exist");
      });

      // All social links must have rel="noopener noreferrer" for security
      it("should add rel='noopener noreferrer' to all social links", () => {
        cy.get("footer")
          .find('a[target="_blank"]')
          .each(($a) => {
            cy.wrap($a).should("have.attr", "rel", "noopener noreferrer");
          });
      });
    });

    // Section 3: Quick Links column 
    describe("Quick Links Column", () => {
      it("should display the 'Quick Links' column heading", () => {
        cy.get("footer").contains("Quick Links").should("exist");
      });

      it("should have a Home quick link", () => {
        cy.get("footer").find('a[href="/"]').should("exist");
      });

      it("should have a Services quick link", () => {
        cy.get("footer").find('a[href="/services"]').should("exist");
      });

      it("should have a Team quick link", () => {
        cy.get("footer").find('a[href="/team"]').should("exist");
      });

      it("should have a Contact quick link", () => {
        cy.get("footer").find('a[href="/contact"]').should("exist");
      });
    });

    // Section 4: Resources column 
    describe("Resources Column", () => {
      it("should display the 'Resources' column heading", () => {
        cy.get("footer").contains("Resources").should("exist");
      });

      it("should have a FAQs link pointing to /faqs", () => {
        cy.get("footer").find('a[href="/faqs"]').should("exist");
      });

      it("should have a Privacy Policy link pointing to /privacy", () => {
        cy.get("footer").find('a[href="/privacy"]').should("exist");
      });

      it("should have a Terms of Service link pointing to /terms", () => {
        cy.get("footer").find('a[href="/terms"]').should("exist");
      });
    });

    // Section 5: Contact Info column
    describe("Contact Info Column", () => {
      it("should display the 'Get in Touch' heading", () => {
        cy.get("footer").contains("Get in Touch").should("exist");
      });

      it("should display the contact email", () => {
        cy.get("footer").contains("literera2@gmail.com").should("exist");
      });

      it("should display the phone number", () => {
        cy.get("footer").contains("+92 3087999292").should("exist");
      });

      it("should display the location", () => {
        cy.get("footer").contains("Islamabad, Pakistan").should("exist");
      });
    });

    // Section 6: Copyright bar
    describe("Copyright Bar", () => {
      // Copyright year is generated dynamically via new Date().getFullYear()
      it("should display the current year in the copyright notice", () => {
        const year = new Date().getFullYear().toString();
        cy.get("footer").contains(year).should("exist");
      });

      it("should display 'All rights reserved' text", () => {
        cy.get("footer").contains("All rights reserved").should("exist");
      });

      it("should display a divider line above the copyright bar", () => {
        cy.get("footer").find(".border-t").should("exist");
      });
    });

    // Section 7: Footer navigation routing 
    describe("Footer Link Routing", () => {
      it("clicking FAQs should navigate to /faqs", () => {
        cy.get("footer").find('a[href="/faqs"]').click();
        cy.url().should("include", "/faqs");
      });

      it("clicking Privacy Policy should navigate to /privacy", () => {
        cy.visit("/");
        cy.scrollTo("bottom");
        cy.get("footer").find('a[href="/privacy"]').click();
        cy.url().should("include", "/privacy");
      });

      it("clicking Terms of Service should navigate to /terms", () => {
        cy.visit("/");
        cy.scrollTo("bottom");
        cy.get("footer").find('a[href="/terms"]').click();
        cy.url().should("include", "/terms");
      });
    });

    // Section 8: Responsive Layout 
    describe("Responsive Layout", () => {
      // On mobile all columns stack — brand text must still be accessible
      it("should render footer content on mobile viewport", () => {
        cy.viewport("iphone-x");
        cy.scrollTo("bottom");
        cy.get("footer").contains("LiterEra").should("exist");
      });

      // Footer grid uses md:grid-cols-4 — on desktop all four columns show
      it("should render the 4-column footer grid on desktop", () => {
        cy.viewport(1280, 720);
        cy.get("footer .grid").should("exist");
      });
    });
  });

  //  FAQ PAGE  (/faqs)
  
  describe("FAQ Page (/faqs)", () => {
    beforeEach(() => {
      cy.visit("/faqs");
    });

    // Section 1: Page load 
    describe("Page Load", () => {
      it("should load the FAQ page at /faqs", () => {
        cy.url().should("include", "/faqs");
      });

      // H1 has no animation class on the outer wrapper after isVisible=true
      it("should display the 'Frequently Asked Questions' heading", () => {
        cy.get("h1").should("contain.text", "Frequently Asked Questions");
      });

      it("should display the subtitle below the heading", () => {
        cy.contains("Find answers to common questions about LiterEra").should(
          "exist",
        );
      });
    });

    // Section 2: Search functionality
    describe("Search Bar", () => {
      // Search input must be present and accept text
      it("should render the search input", () => {
        cy.get("input[placeholder='Search FAQs...']").should("be.visible");
      });

      it("should show 'No FAQs found' when search has no matches", () => {
        cy.get("input[placeholder='Search FAQs...']").type(
          "xyznonexistentterm123",
        );
        cy.contains("No FAQs found matching your search").should("be.visible");
      });

      it("should filter FAQs by answer text as well as question text", () => {
        // "Semantic Scholar" appears in an answer, not a question
        cy.get("input[placeholder='Search FAQs...']").type("Semantic Scholar");
        cy.contains("How does LiterEra generate literature reviews?").should(
          "exist",
        );
      });

      // Search is case-insensitive (toLowerCase used in filter)
      it("should perform a case-insensitive search", () => {
        cy.get("input[placeholder='Search FAQs...']").type("PLAGIARISM");
        cy.contains("Does LiterEra check for plagiarism?").should("exist");
      });

      // Search icon SVG inside the input wrapper
      it("should display a search icon inside the search bar", () => {
        cy.get("input[placeholder='Search FAQs...']")
          .parent()
          .find("svg")
          .should("exist");
      });
    });

    // Section 3: FAQ accordion items 
    describe("FAQ Accordion — Presence", () => {
      // Ten FAQs are defined in the component's data array
      it("should render all 10 FAQ items", () => {
        cy.get("h3").should("have.length.gte", 10);
      });

      // Spot-check key FAQ questions exist in the DOM
      it("should display 'What is LiterEra?' FAQ item", () => {
        cy.contains("What is LiterEra?").should("exist");
      });

      it("should display 'Who can use LiterEra?' FAQ item", () => {
        cy.contains("Who can use LiterEra?").should("exist");
      });

      it("should display the citation styles FAQ item", () => {
        cy.contains("What citation styles does LiterEra support?").should(
          "exist",
        );
      });

      it("should display the data safety FAQ item", () => {
        cy.contains("Is my data safe on LiterEra?").should("exist");
      });

      it("should display the 'How can I contact' FAQ item", () => {
        cy.contains("How can I contact the LiterEra team?").should("exist");
      });
    });

    // Section 4: Accordion expand / collapse
    describe("FAQ Accordion — Expand & Collapse", () => {
      // First FAQ (index 0) is expanded by default (expandedFAQ starts at 0)
      it("should show the first FAQ answer expanded by default", () => {
        cy.contains("LiterEra is an AI-powered web platform").should("exist");
      });

      // Clicking a collapsed FAQ expands its answer
      it("should expand a FAQ answer when its header is clicked", () => {
        cy.contains("Who can use LiterEra?").click();
        cy.contains("students, researchers, and academic professionals").should(
          "exist",
        );
      });

      // Clicking the already-expanded FAQ collapses it (toggles to -1)
      it("should collapse an expanded FAQ when its header is clicked again", () => {
        // The first FAQ is open; click it to close
        cy.contains("What is LiterEra?").click();
        cy.contains("LiterEra is an AI-powered web platform").should(
          "not.exist",
        );
      });

      // Expanding one FAQ while another is open should collapse the old one
      it("should collapse the previously open FAQ when a new one is opened", () => {
        // First FAQ is open by default
        cy.contains("Who can use LiterEra?").click();
        // First FAQ's answer should now be hidden
        cy.contains("LiterEra is an AI-powered web platform").should(
          "not.exist",
        );
        // New FAQ's answer should be visible
        cy.contains("students, researchers, and academic professionals").should(
          "exist",
        );
      });

      // Each accordion item has a chevron SVG that rotates on expand
      it("should render a chevron/arrow SVG inside each FAQ item", () => {
        cy.get("h3").first().parent().parent().find("svg").should("exist");
      });

      // The chevron for the expanded item should have rotate-180 class
      it("should apply rotate-180 to the chevron of the expanded FAQ", () => {
        cy.contains("Who can use LiterEra?").click();
        cy.contains("Who can use LiterEra?")
          .closest(".bg-\\[\\#F2E9DC\\]")
          .find(".rotate-180")
          .should("exist");
      });
    });

    // Section 5: CTA / "Didn't find your answer?" block 
    describe("CTA Section", () => {
      it("should display the 'Didn't find your answer?' heading", () => {
        cy.contains("Didn't find your answer?").should("exist");
      });

      it("should display the support team message", () => {
        cy.contains("Reach out to our support team").should("exist");
      });

      // The CTA button is a mailto: anchor
      it("should display the 'Contact Support' button", () => {
        cy.contains("Contact Support").should("exist");
      });

      it("should link 'Contact Support' to the LiterEra email", () => {
        cy.get('a[href="mailto:literera2@gmail.com"]')
          .contains("Contact Support")
          .should("exist");
      });
    });

    // Section 6: Bottom quote section 
    describe("Quote Section", () => {
      it("should display the bottom quote text", () => {
        cy.contains("Every question matters").should("exist");
      });

      it("should apply a background-image to the quote section", () => {
        cy.get("section")
          .last()
          .invoke("attr", "style")
          .should("include", "background-image");
      });

      it("should have a dark overlay inside the quote section", () => {
        cy.get("section").last().find(".bg-black\\/60").should("exist");
      });
    });

    // Section 7: Responsive Layout 
    describe("Responsive Layout", () => {
      it("should render the FAQ heading on mobile", () => {
        cy.viewport("iphone-x");
        cy.get("h1").should("contain.text", "Frequently Asked Questions");
      });

      it("should render the search bar on mobile", () => {
        cy.viewport("iphone-x");
        cy.get("input[placeholder='Search FAQs...']").should("exist");
      });

      it("should render FAQ items on desktop", () => {
        cy.viewport(1280, 720);
        cy.contains("What is LiterEra?").should("exist");
      });
    });
  }); 

  //  TERMS & CONDITIONS PAGE  (/terms)
 
  describe("Terms & Conditions Page (/terms)", () => {
    beforeEach(() => {
      cy.visit("/terms");
    });

    // Section 1: Page load 
    describe("Page Load", () => {
      it("should load the Terms page at /terms", () => {
        cy.url().should("include", "/terms");
      });

      it("should display the 'Terms & Conditions' heading", () => {
        cy.get("h1").should("contain.text", "Terms & Conditions");
      });

      it("should display the subtitle about reading carefully", () => {
        cy.contains("Please read these terms carefully").should("exist");
      });
    });

    // Section 2: Accordion sections — presence 
    describe("Terms Sections — Presence", () => {
      // There are 14 numbered sections; verify count via h3 headings
      it("should render all 14 terms sections", () => {
        cy.get("h3").should("have.length.gte", 14);
      });

      // Spot-check key section titles
      it("should display '1. Acceptance of Terms' section", () => {
        cy.contains("1. Acceptance of Terms").should("exist");
      });

      it("should display '2. Use License' section", () => {
        cy.contains("2. Use License").should("exist");
      });

      it("should display '7. Modifications' section", () => {
        cy.contains("7. Modifications").should("exist");
      });

      it("should display '8. Governing Law' section", () => {
        cy.contains("8. Governing Law").should("exist");
      });

      it("should display '12. Prohibited Activities' section", () => {
        cy.contains("12. Prohibited Activities").should("exist");
      });

      it("should display '14. Contact Information' section", () => {
        cy.contains("14. Contact Information").should("exist");
      });
    });

    // Section 3: Accordion expand / collapse 
    describe("Terms Accordion — Expand & Collapse", () => {
      // First section (index 0) is expanded by default (expandedSection=0)
      it("should show the first section expanded by default", () => {
        cy.contains("By accessing and using LiterEra, you accept").should(
          "exist",
        );
      });

      // Clicking a collapsed section reveals its content
      it("should expand a section when its title is clicked", () => {
        cy.contains("2. Use License").click();
        cy.contains("grant of a license").should("exist");
      });

      // Clicking the same open section collapses it
      it("should collapse an expanded section when clicked again", () => {
        cy.contains("1. Acceptance of Terms").click();
        cy.contains("By accessing and using LiterEra, you accept").should(
          "not.exist",
        );
      });

      // Opening a new section collapses the previously open one
      it("should close the previously open section when a new one is opened", () => {
        // Section 1 is open by default; open section 3
        cy.contains("3. Disclaimer").click();
        // Section 1 content should now be hidden
        cy.contains("By accessing and using LiterEra, you accept").should(
          "not.exist",
        );
        // Section 3 content should be visible
        cy.contains("on an 'as is' basis").should("exist");
      });

      // The "Governing Law" section should mention Pakistan
      it("should display Pakistan in the Governing Law section when expanded", () => {
        cy.contains("8. Governing Law").click();
        cy.contains("Pakistan").should("exist");
      });

      // Each section has a chevron arrow SVG
      it("should render a chevron SVG arrow in each section header", () => {
        cy.get("h3").first().parent().parent().find("svg").should("exist");
      });
    });

    // Section 4: Contact / CTA block
    describe("Contact Section", () => {
      it("should display the 'Have Questions?' heading", () => {
        cy.contains("Have Questions?").should("exist");
      });

      it("should display the contact encouragement text", () => {
        cy.contains("please don't hesitate to contact our team").should(
          "exist",
        );
      });

      it("should have a 'Contact Us' mailto link", () => {
        cy.get('a[href="mailto:literera2@gmail.com"]')
          .contains("Contact Us")
          .should("exist");
      });
    });

    // Section 5: Bottom quote section
    describe("Quote Section", () => {
      it("should display the bottom quote text", () => {
        cy.contains("Trust is built on clarity").should("exist");
      });

      it("should apply a background-image to the quote section", () => {
        cy.get("section")
          .last()
          .invoke("attr", "style")
          .should("include", "background-image");
      });

      it("should have a dark overlay inside the quote section", () => {
        cy.get("section").last().find(".bg-black\\/60").should("exist");
      });
    });

    // Section 6: Responsive
    describe("Responsive Layout", () => {
      it("should render the Terms heading on mobile", () => {
        cy.viewport("iphone-x");
        cy.get("h1").should("contain.text", "Terms & Conditions");
      });

      it("should render all section titles on desktop", () => {
        cy.viewport(1280, 720);
        cy.contains("1. Acceptance of Terms").should("exist");
        cy.contains("14. Contact Information").should("exist");
      });
    });
  });

  //  PRIVACY POLICY PAGE  (/privacy)
 
  describe("Privacy Policy Page (/privacy)", () => {
    beforeEach(() => {
      cy.visit("/privacy");
    });

    // Section 1: Page load 
    describe("Page Load", () => {
      it("should load the Privacy Policy page at /privacy", () => {
        cy.url().should("include", "/privacy");
      });

      it("should display the 'Privacy Policy' heading", () => {
        cy.get("h1").should("contain.text", "Privacy Policy");
      });

      it("should display the subtitle about privacy importance", () => {
        cy.contains("Your privacy is important to us").should("exist");
      });

      // Last-updated date is hardcoded in the component
      it("should display the 'Last Updated: November 2024' notice", () => {
        cy.contains("Last Updated: November 2024").should("exist");
      });
    });

    // Section 2: Introduction block
    describe("Introduction Block", () => {
      // Static intro card above the accordion sections
      it("should display the intro paragraph", () => {
        cy.contains('Welcome to LiterEra ("we," "our," or "us")').should(
          "exist",
        );
      });
    });

    // Section 3: Accordion sections — presence
    describe("Privacy Sections — Presence", () => {
      // There are 10 sections; assert via h2 headings (Privacy uses h2, not h3)
      it("should render all 10 privacy sections", () => {
        cy.get("h2.text-lg, h2[class*='text-lg']").should(
          "have.length.gte",
          10,
        );
      });

      // Spot-check section titles
      it("should display '1. Information We Collect' section", () => {
        cy.contains("1. Information We Collect").should("exist");
      });

      it("should display '2. How We Use Your Information' section", () => {
        cy.contains("2. How We Use Your Information").should("exist");
      });

      it("should display '5. Data Security' section", () => {
        cy.contains("5. Data Security").should("exist");
      });

      it("should display '7. Your Rights' section", () => {
        cy.contains("7. Your Rights").should("exist");
      });

      it("should display '8. Children's Privacy' section", () => {
        cy.contains("Children").should("exist");
      });

      it("should display '10. Changes to This Policy' section", () => {
        cy.contains("10. Changes to This Policy").should("exist");
      });
    });

    // Section 4: Accordion expand / collapse 
    describe("Privacy Accordion — Expand & Collapse", () => {
      // No section is expanded by default (expandedSection starts as null)
      it("should render all sections collapsed by default", () => {
        // None of the answer bodies should be in the DOM yet
        cy.contains("When you sign up or use LiterEra").should("not.exist");
      });

      // Clicking a section expands it
      it("should expand section 1 when its title is clicked", () => {
        cy.contains("1. Information We Collect").click();
        cy.contains("Personal Information").should("exist");
      });

      // Section 1 has subsections (Personal Info, Uploaded Docs, Auto-collected)
      it("should show all three subsections inside section 1 when expanded", () => {
        cy.contains("1. Information We Collect").click();
        cy.contains("Personal Information").should("exist");
        cy.contains("Uploaded Documents and Input Data").should("exist");
        cy.contains("Automatically Collected Information").should("exist");
      });

      // Clicking an open section collapses it (toggles back to null)
      it("should collapse an open section when clicked again", () => {
        cy.contains("1. Information We Collect").click();
        cy.contains("Personal Information").should("exist");
        cy.contains("1. Information We Collect").click();
        cy.contains("Personal Information").should("not.exist");
      });

      // Expanding section 2 should collapse section 1
      it("should close the previously open section when another is opened", () => {
        cy.contains("1. Information We Collect").click();
        cy.contains("Personal Information").should("exist");
        cy.contains("2. How We Use Your Information").click();
        cy.contains("Personal Information").should("not.exist");
        cy.contains("We use the collected information").should("exist");
      });

      // Data Security section mentions bcrypt
      it("should display bcrypt information inside the Data Security section", () => {
        cy.contains("5. Data Security").click();
        cy.contains("bcrypt").should("exist");
      });

      // Children's Privacy section mentions age 13
      it("should display age 13 inside the Children's Privacy section", () => {
        cy.contains("Children").click();
        cy.contains("13").should("exist");
      });

      // Chevron arrow present in each section header
      it("should render a chevron SVG in every section header", () => {
        cy.get("h2.text-lg")
          .first()
          .parent()
          .parent()
          .find("svg")
          .should("exist");
      });
    });

    // Section 5: Contact block
    describe("Contact Section", () => {
      it("should display the 'Contact Us' heading in the contact block", () => {
        // This h2 is in the contact card at the bottom, not a section header
        cy.contains("h2", "Contact Us").should("exist");
      });

      it("should display the support encouragement text", () => {
        cy.contains(
          "questions, concerns, or feedback about this Privacy Policy",
        ).should("exist");
      });

      // The "Contact Us" CTA link has an email icon and mailto href
      it("should have a 'Contact Us' mailto link", () => {
        cy.get('a[href="mailto:literera2@gmail.com"]').should("exist");
      });

      it("should display 'Islamabad, Pakistan' in the contact block", () => {
        cy.get("footer").contains("Islamabad, Pakistan").should("exist");
      });
    });

    // Section 6: Bottom quote section
    describe("Quote Section", () => {
      it("should display the bottom quote text", () => {
        cy.contains("Your research belongs to you").should("exist");
      });

      it("should apply a background-image to the quote section", () => {
        cy.get("section")
          .last()
          .invoke("attr", "style")
          .should("include", "background-image");
      });

      it("should have a dark overlay inside the quote section", () => {
        cy.get("section").last().find(".bg-black\\/60").should("exist");
      });
    });

    // Section 7: Responsive Layout
    describe("Responsive Layout", () => {
      it("should render the Privacy heading on mobile", () => {
        cy.viewport("iphone-x");
        cy.get("h1").should("contain.text", "Privacy Policy");
      });

      it("should expand a section correctly on mobile viewport", () => {
        cy.viewport("iphone-x");
        cy.contains("5. Data Security").scrollIntoView().click();
        cy.contains("bcrypt").should("exist");
      });

      it("should render all section titles on desktop", () => {
        cy.viewport(1280, 720);
        cy.contains("1. Information We Collect").should("exist");
        cy.contains("10. Changes to This Policy").should("exist");
      });
    });
  });

  //  LAYOUT INTEGRATION — Navbar + Footer on all extra routes
 
  describe("Layout Integration (Navbar + Footer on extra routes)", () => {
    const extraRoutes = ["/faqs", "/terms", "/privacy"];

    extraRoutes.forEach((route) => {
      it(`should render the Navbar on ${route}`, () => {
        cy.visit(route);
        cy.get("nav").should("exist");
        cy.get("nav").contains("LiterEra").should("exist");
      });

      it(`should render the Footer on ${route}`, () => {
        cy.visit(route);
        cy.scrollTo("bottom");
        cy.get("footer").should("exist");
        cy.get("footer").contains("LiterEra").should("exist");
      });
    });

    // All extra routes should return HTTP 200
    it("should return HTTP 200 for /faqs, /terms, and /privacy", () => {
      ["/faqs", "/terms", "/privacy"].forEach((route) => {
        cy.request(route).its("status").should("eq", 200);
      });
    });
  });
});
