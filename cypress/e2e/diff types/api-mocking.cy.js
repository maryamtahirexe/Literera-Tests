/// <reference types="cypress" />

describe('API Mocking - LiterEra', () => {
  
  before(() => {
    cy.task('log', '\nTesting API Mocking with cy.intercept()');
  });

  context('Contact Form API Mocking', () => {
    
    beforeEach(() => {
      cy.visit('/contact');
    });

    it('TC1: Should mock successful contact form submission', () => {
      cy.fixture('contact').then((contact) => {
        // Mock the API response
        cy.intercept('POST', '**/api/contact', {
          statusCode: 200,
          body: contact.successResponse
        }).as('contactSubmit');

        // Fill and submit form
        cy.fillContactForm(contact.validContact);
        cy.get('button[type="submit"]').click();

        // Wait for mocked API
        cy.wait('@contactSubmit').then((interception) => {
          cy.task('log', 'API Request intercepted:');
          cy.task('table', interception.request.body);
          
          // Verify request payload
          expect(interception.request.body.name).to.eq(contact.validContact.name);
          expect(interception.request.body.email).to.eq(contact.validContact.email);
        });

        // Verify success message
        cy.contains('Email sent successfully').should('be.visible');
      });
    });

    it('TC2: Should mock failed contact form submission', () => {
      cy.fixture('contact').then((contact) => {
        // Mock error response
        cy.intercept('POST', '**/api/contact', {
          statusCode: 500,
          body: contact.errorResponse
        }).as('contactError');

        cy.fillContactForm(contact.validContact);
        cy.get('button[type="submit"]').click();

        cy.wait('@contactError');

        // Verify error message
        cy.contains(/error|failed/i).should('be.visible');
      });
    });

    it('TC3: Should modify API response on the fly', () => {
      // Intercept and modify response
      cy.intercept('POST', '**/api/contact', (req) => {
        req.reply({
          statusCode: 200,
          body: {
            success: true,
            message: 'Custom mocked message: Email sent!'
          }
        });
      }).as('modifiedResponse');

      cy.fixture('contact').then((contact) => {
        cy.fillContactForm(contact.validContact);
        cy.get('button[type="submit"]').click();

        cy.wait('@modifiedResponse');
        cy.contains('Custom mocked message').should('be.visible');
      });
    });
  });

  context('Authentication API Mocking', () => {
    
    it('TC4: Should mock OTP request for login', () => {
      cy.fixture('users').then((users) => {
        // Mock OTP request
        cy.intercept('POST', '**/user/request-login-otp', {
          statusCode: 200,
          body: users.loginResponse
        }).as('otpRequest');

        cy.visit('/signin');
        cy.get('input[name="email"]').type(users.validUser.email);
        cy.get('input[name="password"]').type(users.validUser.password);
        cy.get('button[type="submit"]').click();

        // Wait for mocked OTP request
        cy.wait('@otpRequest').then((interception) => {
          cy.task('log', 'OTP Request Details:');
          cy.task('table', {
            email: interception.request.body.email,
            status: interception.response.statusCode
          });
        });

        // Should show OTP input screen
        cy.contains('Enter OTP').should('be.visible');
      });
    });

    it('TC5: Should mock successful OTP verification', () => {
      cy.fixture('users').then((users) => {
        // Mock OTP request first
        cy.intercept('POST', '**/user/request-login-otp', {
          statusCode: 200,
          body: users.loginResponse
        }).as('otpRequest');

        // Mock OTP verification
        cy.intercept('POST', '**/user/verify-login-otp', {
          statusCode: 200,
          body: users.verifyOTPResponse
        }).as('otpVerify');

        cy.visit('/signin');
        cy.get('input[name="email"]').type(users.validUser.email);
        cy.get('input[name="password"]').type(users.validUser.password);
        cy.get('button[type="submit"]').click();

        cy.wait('@otpRequest');

        // Enter OTP
        cy.get('input[name="otp"]').type(Cypress.env('testOTP'));
        cy.get('button[type="submit"]').click();

        cy.wait('@otpVerify').then((interception) => {
          // Verify token is returned
          expect(interception.response.body.token).to.exist;
          cy.task('log', `Token received: ${interception.response.body.token.substring(0, 20)}...`);
        });

        // Should redirect to dashboard
        cy.url().should('include', '/dashboard');
      });
    });

    it('TC6: Should mock invalid OTP error', () => {
      cy.fixture('users').then((users) => {
        cy.intercept('POST', '**/user/request-login-otp', {
          statusCode: 200,
          body: users.loginResponse
        }).as('otpRequest');

        // Mock invalid OTP
        cy.intercept('POST', '**/user/verify-login-otp', {
          statusCode: 400,
          body: { message: 'Invalid OTP' }
        }).as('invalidOTP');

        cy.visit('/signin');
        cy.get('input[name="email"]').type(users.validUser.email);
        cy.get('input[name="password"]').type(users.validUser.password);
        cy.get('button[type="submit"]').click();

        cy.wait('@otpRequest');

        cy.get('input[name="otp"]').type('999999');
        cy.get('button[type="submit"]').click();

        cy.wait('@invalidOTP');
        cy.contains('Invalid OTP').should('be.visible');
      });
    });
  });

  context('Topic Search API Mocking', () => {
    
    beforeEach(() => {
      // Login first
      cy.fixture('users').then((users) => {
        cy.intercept('POST', '**/user/request-login-otp', {
          statusCode: 200,
          body: users.loginResponse
        });
        cy.intercept('POST', '**/user/verify-login-otp', {
          statusCode: 200,
          body: users.verifyOTPResponse
        });
        cy.loginByAPI(users.validUser.email, users.validUser.password);
      });
      
      cy.visit('/dashboard/topic');
    });

    it('TC7: Should mock successful paper search', () => {
      cy.fixture('papers').then((papers) => {
        // Mock search API
        cy.intercept('POST', '**/api/research/search', {
          statusCode: 200,
          body: papers.searchResponse,
          delay: 500 // Simulate network delay
        }).as('paperSearch');

        // Perform search
        cy.get('input[placeholder*="Search topic"]').type('Machine Learning{enter}');

        // Verify loading state
        cy.get('svg[class*="animate-spin"]').should('exist');

        // Wait for mocked response
        cy.wait('@paperSearch').then((interception) => {
          cy.task('log', `Papers returned: ${interception.response.body.results.length}`);
          
          // Verify search query
          expect(interception.request.body.topic).to.eq('Machine Learning');
        });

        // Verify results are displayed
        cy.contains('Deep Learning for Natural Language Processing').should('be.visible');
        cy.contains('Attention Mechanisms in Neural Networks').should('be.visible');
      });
    });

    it('TC8: Should mock empty search results', () => {
      cy.fixture('papers').then((papers) => {
        cy.intercept('POST', '**/api/research/search', {
          statusCode: 200,
          body: papers.emptySearchResponse
        }).as('emptySearch');

        cy.get('input[placeholder*="Search topic"]').type('Nonexistent Topic{enter}');

        cy.wait('@emptySearch');

        // Should show no results message
        cy.contains(/no relevant papers found/i).should('be.visible');
      });
    });

    it('TC9: Should mock search API failure', () => {
      cy.fixture('papers').then((papers) => {
        cy.intercept('POST', '**/api/research/search', {
          statusCode: 500,
          body: papers.errorSearchResponse
        }).as('searchError');

        cy.get('input[placeholder*="Search topic"]').type('Test Query{enter}');

        cy.wait('@searchError');

        // Should show error message
        cy.contains(/failed|error/i).should('be.visible');
      });
    });

    it('TC10: Should verify paper details in results', () => {
      cy.fixture('papers').then((papers) => {
        cy.intercept('POST', '**/api/research/search', {
          statusCode: 200,
          body: papers.searchResponse
        }).as('paperSearch');

        cy.get('input[placeholder*="Search topic"]').type('AI Research{enter}');
        cy.wait('@paperSearch');

        // Verify first paper details
        const firstPaper = papers.searchResponse.results[0];
        cy.contains(firstPaper.title).should('be.visible');
        cy.contains(firstPaper.venue).should('be.visible');
        cy.contains(firstPaper.year.toString()).should('be.visible');
        cy.contains(`${firstPaper.citation_count} citations`).should('be.visible');
      });
    });
  });

  after(() => {
    cy.task('log', 'API Mocking tests completed\n');
  });
});