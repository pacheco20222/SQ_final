import users from '../../fixtures/users.json';
import loginPage from '../../pages/LoginPage';
import clientsPage from '../../pages/ClientsPage';

// UI regression, part 1: login decision table and route guards (R-01).
// Decision table: email valid/empty x password valid/wrong/empty. State transition: logged out, 401 expiry.
describe('Regression - Authentication Decision Table & Route Guards', () => {
  before(() => {
    cy.request('/').its('status').should('eq', 200);
  });

  afterEach(() => {
    cy.clearCookies();
    cy.clearLocalStorage();
  });

  describe('Data-Driven Login Validation (Synchronous Fixture: users.invalid)', () => {
    beforeEach(() => {
      loginPage.visit();
    });

    // one test per row of users.invalid (UI-RG-01 to 04)
    users.invalid.forEach(({ id, case: scenario, technique, username, password, expectsApiCall, error }) => {
      it(`${id} [${technique}][Negative] rejects login for ${scenario}`, () => {
        // Arrange
        let loginCalls = 0;
        cy.intercept('POST', '/api/v1/auth/login/', (req) => {
          loginCalls += 1;
          req.continue();
        }).as('loginAttempt');

        // Act
        loginPage.login(username, password);

        // Assert
        if (expectsApiCall) {
          cy.wait('@loginAttempt').then(({ response }) => {
            expect(response.statusCode).to.eq(401);
            expect(loginCalls).to.eq(1);
          });
        } else {
          cy.then(() => {
            expect(loginCalls, 'client-side validation prevents API call').to.eq(0);
          });
        }

        loginPage.elements
          .errorMessage()
          .should('be.visible')
          .normalizedText()
          .should('eq', error);
        cy.url().should('include', '/login');
      });
    });
  });

  describe('Route Protection & Session State Transitions', () => {
    it('UI-RG-05 [State Transition][Negative] redirects unauthenticated visitor from protected route to /login', () => {
      // Arrange
      cy.clearCookies();
      cy.clearLocalStorage();

      // Act
      clientsPage.visit();

      // Assert
      cy.url().should('include', '/login').and('not.include', '/quoting/clients');
      loginPage.elements.form().should('be.visible');
    });

    it('UI-RG-06 [State Transition][Edge] transitions user back to /login when API and refresh return 401', () => {
      // Arrange: logged in, then the API answers 401 as if the token expired
      cy.loginBySession();
      cy.intercept('GET', /\/api\/v1\/quoting\/contacts\/(\?.*)?$/, {
        statusCode: 401,
        body: { detail: 'Given token not valid for any token type' },
      }).as('expiredContactsCall');
      cy.intercept('POST', '/api/v1/auth/refresh/', {
        statusCode: 401,
        body: { detail: 'Token is blacklisted' },
      }).as('expiredRefreshCall');

      // Act
      clientsPage.visit();

      // Assert: the 401 handler clears the session and goes to /login
      cy.wait('@expiredRefreshCall').its('response.statusCode').should('eq', 401);
      cy.url().should('include', '/login');
      loginPage.elements.form().should('be.visible');
    });
  });
});
