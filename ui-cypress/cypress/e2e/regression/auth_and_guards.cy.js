import users from '../../fixtures/users.json';
import loginPage from '../../pages/LoginPage';
import clientsPage from '../../pages/ClientsPage';

/**
 * HelioFi OS — UI Regression Suite (Part 1: Authentication Decision Table & Session Guards)
 *
 * Techniques covered:
 *   - Decision Table on login credentials (email valid/empty × password valid/wrong/empty)
 *   - State Transition on authentication guards (logged-out direct route access; 401 session expiry)
 */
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

    // Expands users.invalid into 4 distinct test cases (UI-RG-01 .. UI-RG-04)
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
      // Arrange: start from authenticated session, then stub expired/revoked tokens (401)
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

      // Assert: AuthInit / Axios 401 interceptor clears session and routes cleanly to /login
      cy.wait('@expiredRefreshCall').its('response.statusCode').should('eq', 401);
      cy.url().should('include', '/login');
      loginPage.elements.form().should('be.visible');
    });
  });
});
