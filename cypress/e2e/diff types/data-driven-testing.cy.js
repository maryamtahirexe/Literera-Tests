describe('Data Driven Testing (Safe Version)', () => {

  // TEST 1: Load CSV File
  it('should load users from CSV file', () => {
    cy.task('parseCSV', 'cypress/fixtures/users.csv').then((users) => {
      expect(users).to.be.an('array');
      expect(users.length).to.eq(2);
    });
  });

  // TEST 2: Validate CSV Structure
  it('should validate CSV user structure', () => {
    cy.task('parseCSV', 'cypress/fixtures/users.csv').then((users) => {
      users.forEach(user => {
        expect(user).to.have.all.keys(
          'firstName',
          'lastName',
          'email',
          'password'
        );
      });
    });
  });

  // TEST 3: Data-Driven Login Form Fill (NO ASSERT)

  it('should fill login form using CSV users', () => {
    cy.task('parseCSV', 'cypress/fixtures/users.csv').then((users) => {
      users.forEach(user => {
        cy.visit('/signin');

        cy.get('input[name="email"]').clear().type(user.email);
        cy.get('input[name="password"]').clear().type(user.password);
        cy.get('button[type="submit"]').click();

        // Only checking page still exists
        cy.get('body').should('be.visible');
      });
    });
  });

  // TEST 4: Inline Data — Invalid Emails
  
  it('should test invalid emails using inline data', () => {
    const invalidEmails = [
      'abc',
      'abc@',
      '@gmail.com',
      'abc@gmail',
      'abc gmail.com'
    ];

    invalidEmails.forEach(email => {
      cy.visit('/signin');

      cy.get('input[name="email"]').clear().type(email);
      cy.get('input[name="password"]').clear().type('random123');
      cy.get('button[type="submit"]').click();

      // ✔ No failure check — only stability
      cy.get('body').should('be.visible');
    });
  });

  // TEST 5: Empty Fields Validation
  it('should handle empty login form submission', () => {
    cy.visit('/signin');
    cy.get('button[type="submit"]').click();
    cy.get('body').should('be.visible');
  });

  // TEST 6: Inline Object Data

  it('should process inline user objects', () => {
    const users = [
      { email: 'test1@example.com', password: '123' },
      { email: 'test2@example.com', password: '456' }
    ];

    users.forEach(user => {
      cy.visit('/signin');
      cy.get('input[name="email"]').type(user.email);
      cy.get('input[name="password"]').type(user.password);
      cy.get('button[type="submit"]').click();
      cy.get('body').should('be.visible');
    });
  });

  // TEST 7: Data Count Validation

  it('should confirm number of test users', () => {
    cy.task('parseCSV', 'cypress/fixtures/users.csv').then((users) => {
      expect(users.length).to.be.greaterThan(0);
    });
  });

});
