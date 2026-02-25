describe('API Requests - LiterEra Authentication', () => {
  
  const apiUrl = Cypress.env('apiUrl');

  context('Signin Flow - API Testing', () => {
    
    it('TC1: Send login OTP request via API (POST)', () => {
      // Load test user data
      cy.fixture('users').then((users) => {
        
        // SENDING API REQUEST using cy.request()
        cy.request({
          method: 'POST',
          url: `${apiUrl}/user/request-login-otp`,
          body: {
            email: users.validUser.email,
            password: users.validUser.password
          },
          failOnStatusCode: false // Don't fail test if status is not 2xx
        }).then((response) => {
          
          // Log the response
          cy.log('API Response Status:', response.status);
          cy.log('API Response Body:', JSON.stringify(response.body));
          
          // Assertions
          if (response.status === 200) {
            expect(response.body.message).to.include('OTP sent');
            expect(response.body.email).to.eq(users.validUser.email);
            
            // Verify response structure
            expect(response.body).to.have.property('message');
            expect(response.body).to.have.property('email');
          } else if (response.status === 404) {
            // User not found
            expect(response.body.message).to.include('User not found');
          } else if (response.status === 400) {
            // Invalid credentials
            expect(response.body.message).to.include('Invalid credentials');
          }
        });
      });
    });

    it('TC2: Verify OTP via API (POST)', () => {
      cy.fixture('users').then((users) => {
        
        // First, request OTP
        cy.request({
          method: 'POST',
          url: `${apiUrl}/user/request-login-otp`,
          body: {
            email: users.validUser.email,
            password: users.validUser.password
          },
          failOnStatusCode: false
        });

        // Then verify OTP
        // SENDING SECOND API REQUEST
        cy.request({
          method: 'POST',
          url: `${apiUrl}/user/verify-login-otp`,
          body: {
            email: users.validUser.email,
            otp: Cypress.env('testOTP')
          },
          failOnStatusCode: false
        }).then((response) => {
          
          cy.log('OTP Verification Status:', response.status);
          cy.log('Token Received:', response.body.token ? 'Yes' : 'No');

          if (response.status === 200) {
            // Successful verification
            expect(response.body).to.have.property('token');
            expect(response.body).to.have.property('user');
            expect(response.body.token).to.be.a('string');
            expect(response.body.user).to.have.property('email');
            expect(response.body.user.email).to.eq(users.validUser.email);
          } else if (response.status === 400) {
            // Invalid OTP
            expect(response.body.message).to.include('Invalid OTP');
          }
        });
      });
    });

    it('TC3: Test invalid email via API', () => {
      // SENDING API REQUEST with invalid data
      cy.request({
        method: 'POST',
        url: `${apiUrl}/user/request-login-otp`,
        body: {
          email: 'nonexistent@example.com',
          password: 'wrongpassword'
        },
        failOnStatusCode: false
      }).then((response) => {
        
        cy.log('Invalid Login Response:', response.status);
        
        // Should return 404 (user not found) or 400 (invalid credentials)
        expect(response.status).to.be.oneOf([400, 404]);
        expect(response.body).to.have.property('message');
        expect(response.body.message).to.match(/not found|Invalid credentials/i);
      });
    });

    it('TC4: Test missing password via API', () => {
      cy.fixture('users').then((users) => {
        
        // SENDING API REQUEST with missing field
        cy.request({
          method: 'POST',
          url: `${apiUrl}/user/request-login-otp`,
          body: {
            email: users.validUser.email
            // password is missing
          },
          failOnStatusCode: false
        }).then((response) => {
          
          cy.log('Missing Password Response:', response.status);
          
          // Should return 400 (bad request)
          expect(response.status).to.eq(400);
          expect(response.body.message).to.match(/required|password/i);
        });
      });
    });

    it('TC5: Measure API response time', () => {
      cy.fixture('users').then((users) => {
        const startTime = Date.now();

        // SENDING API REQUEST and measuring time
        cy.request({
          method: 'POST',
          url: `${apiUrl}/user/request-login-otp`,
          body: {
            email: users.validUser.email,
            password: users.validUser.password
          },
          failOnStatusCode: false
        }).then((response) => {
          const endTime = Date.now();
          const responseTime = endTime - startTime;

          cy.log(`API Response Time: ${responseTime}ms`);
          cy.log(`Status Code: ${response.status}`);

          // Assert response time is reasonable (< 3 seconds)
          expect(responseTime).to.be.lessThan(3000);
          
          // Log for reporting
          cy.log('Performance Test:', {
            endpoint: '/user/request-login-otp',
            responseTime: `${responseTime}ms`,
            status: response.status,
            passed: responseTime < 3000 ? 'Yes' : 'No'
          });
        });
      });
    });
  });

  context('Password Reset Flow - API Testing', () => {
    
    it('TC6: Request password reset OTP via API', () => {
      cy.fixture('users').then((users) => {
        
        // SENDING PASSWORD RESET API REQUEST
        cy.request({
          method: 'POST',
          url: `${apiUrl}/user/request-password-reset`,
          body: {
            email: users.validUser.email
          },
          failOnStatusCode: false
        }).then((response) => {
          
          cy.log('Password Reset Status:', response.status);
          cy.log('Response Message:', response.body.message);

          if (response.status === 200) {
            expect(response.body.message).to.include('OTP sent');
            expect(response.body).to.have.property('email');
          } else if (response.status === 404) {
            expect(response.body.message).to.include('not found');
          }
        });
      });
    });

    it('TC7: Verify reset OTP via API', () => {
      cy.fixture('users').then((users) => {
        
        // First request reset
        cy.request({
          method: 'POST',
          url: `${apiUrl}/user/request-password-reset`,
          body: {
            email: users.validUser.email
          },
          failOnStatusCode: false
        });

        // Then verify OTP
        // SENDING VERIFY OTP API REQUEST
        cy.request({
          method: 'POST',
          url: `${apiUrl}/user/verify-otp`,
          body: {
            email: users.validUser.email,
            otp: Cypress.env('testOTP')
          },
          failOnStatusCode: false
        }).then((response) => {
          
          cy.log('OTP Verification:', response.status);

          if (response.status === 200) {
            expect(response.body.message).to.include('verified');
          } else if (response.status === 400) {
            expect(response.body.message).to.match(/Invalid OTP|expired/i);
          }
        });
      });
    });

    it('TC8: Reset password via API', () => {
      cy.fixture('users').then((users) => {
        
        // Request reset OTP first
        cy.request({
          method: 'POST',
          url: `${apiUrl}/user/request-password-reset`,
          body: {
            email: users.validUser.email
          },
          failOnStatusCode: false
        });

        // Reset password with OTP
        // SENDING RESET PASSWORD API REQUEST
        cy.request({
          method: 'POST',
          url: `${apiUrl}/user/reset-password`,
          body: {
            email: users.validUser.email,
            otp: Cypress.env('testOTP'),
            newPassword: 'NewPassword@123'
          },
          failOnStatusCode: false
        }).then((response) => {
          
          cy.log('Password Reset Status:', response.status);

          if (response.status === 200) {
            expect(response.body.message).to.include('reset');
            expect(response.body).to.have.property('token');
            expect(response.body).to.have.property('user');
          } else if (response.status === 400) {
            expect(response.body.message).to.match(/Invalid OTP|expired|short/i);
          }
        });
      });
    });
  });

  context('Email Verification - API Testing', () => {
    
    it('TC9: Send verification email via API', () => {
      cy.fixture('users').then((users) => {
        const newUser = users.newUser;

        // SENDING VERIFICATION EMAIL API REQUEST
        cy.request({
          method: 'POST',
          url: `${apiUrl}/user/send-verification-email`,
          body: {
            email: newUser.email,
            firstName: newUser.firstName,
            lastName: newUser.lastName,
            password: newUser.password
          },
          failOnStatusCode: false
        }).then((response) => {
          
          cy.log('Verification Email Status:', response.status);
          cy.log('Response:', response.body.message);

          // 200 if email sent, 400 if user already exists
          expect(response.status).to.be.oneOf([200, 400]);
          
          if (response.status === 200) {
            expect(response.body.message).to.include('Verification email sent');
          } else if (response.status === 400) {
            expect(response.body.message).to.include('already registered');
          }
        });
      });
    });

    it('TC10: Verify Google account via API', () => {
      cy.fixture('users').then((users) => {
        
        // SENDING GOOGLE VERIFICATION API REQUEST
        cy.request({
          method: 'POST',
          url: `${apiUrl}/user/verify-google`,
          body: {
            email: users.validUser.email
          },
          failOnStatusCode: false
        }).then((response) => {
          
          cy.log('Google Verification Status:', response.status);

          if (response.status === 200) {
            expect(response.body).to.have.property('valid');
            expect(response.body).to.have.property('message');
          } else if (response.status === 400) {
            expect(response.body.message).to.match(/failed validation|invalid/i);
          }
        });
      });
    });
  });

  context('Chained API Requests', () => {
    
    it('TC11: Complete login flow with chained API requests', () => {
      cy.fixture('users').then((users) => {
        let authToken;
        let userEmail = users.validUser.email;

        // STEP 1: Request OTP
        cy.request({
          method: 'POST',
          url: `${apiUrl}/user/request-login-otp`,
          body: {
            email: users.validUser.email,
            password: users.validUser.password
          },
          failOnStatusCode: false
        }).then((otpResponse) => {
          
          cy.log('Step 1: OTP Request -', otpResponse.status);
          expect(otpResponse.status).to.be.oneOf([200, 404, 400]);

          if (otpResponse.status === 200) {
            // STEP 2: Verify OTP (chained request)
            return cy.request({
              method: 'POST',
              url: `${apiUrl}/user/verify-login-otp`,
              body: {
                email: userEmail,
                otp: Cypress.env('testOTP')
              },
              failOnStatusCode: false
            });
          }
        }).then((verifyResponse) => {
          
          if (verifyResponse && verifyResponse.status === 200) {
            cy.log('Step 2: OTP Verified -', verifyResponse.status);
            
            authToken = verifyResponse.body.token;
            const userId = verifyResponse.body.user._id;
            
            expect(authToken).to.exist;
            expect(userId).to.exist;

            // STEP 3: Get user profile (chained request with auth)
            return cy.request({
              method: 'GET',
              url: `${apiUrl}/user/${userId}`,
              headers: {
                'Authorization': `Bearer ${authToken}`
              },
              failOnStatusCode: false
            });
          }
        }).then((profileResponse) => {
          
          if (profileResponse && profileResponse.status === 200) {
            cy.log('Step 3: Profile Retrieved -', profileResponse.status);
            
            expect(profileResponse.body).to.have.property('email');
            expect(profileResponse.body).to.have.property('firstName');
            expect(profileResponse.body).to.not.have.property('password');
            
            cy.log('Complete Flow Success!', {
              step1: 'OTP Requested',
              step2: 'OTP Verified',
              step3: 'Profile Retrieved'
            });
          }
        });
      });
    });
  });
});