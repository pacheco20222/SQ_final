import loginPage from '../pages/LoginPage';
import { buildClient } from './factories/client.factory';

const CACHED_ACCESS_COOKIE = '__cy_access_token';

/**
 * Resolves sensitive credentials from cypress.env.json via Cypress 16's secure cy.env() API
 * (keeping secrets in the Node host process and out of browser logs).
 */
const resolveCredentials = (emailArg, passwordArg) => {
  if (emailArg && passwordArg) {
    return cy.wrap({ email: emailArg, password: passwordArg }, { log: false });
  }
  return cy.env(['installerEmail', 'installerPassword'], { log: false }).then(({ installerEmail, installerPassword }) => ({
    email: emailArg || installerEmail,
    password: passwordArg || installerPassword,
  }));
};

/**
 * 1. Simple Parent Custom Command: cy.login(email, password)
 *    Executes the full UI login flow via LoginPage POM.
 *    Defaults to credentials from cypress.env.json via cy.env() so secrets never appear in code.
 */
Cypress.Commands.add('login', (emailArg, passwordArg) => {
  resolveCredentials(emailArg, passwordArg).then(({ email, password }) => {
    loginPage.visit();
    loginPage.login(email, password);
  });
});

/**
 * 2. Session Parent Custom Command: cy.loginBySession(email, password)
 *    Uses cy.session() with validate() so non-login tests skip repeating the login form.
 *    Stores the real 15-minute signed JWT access token in the session cookie snapshot so
 *    cold-boot /api/v1/auth/refresh/ calls receive the valid JWT without rotating/blacklisting
 *    the refresh cookie or exhausting DRF's 10/min /auth/login/ throttle.
 */
Cypress.Commands.add('loginBySession', (emailArg, passwordArg) => {
  resolveCredentials(emailArg, passwordArg).then(({ email, password }) => {
    cy.session(
      [email],
      () => {
        cy.intercept('POST', '/api/v1/auth/login/').as('sessionLogin');
        loginPage.visit();
        loginPage.login(email, password);
        cy.wait('@sessionLogin').then(({ response }) => {
          expect(response.statusCode).to.eq(200);
          cy.setCookie(CACHED_ACCESS_COOKIE, response.body.access, { log: false });
        });
        cy.url().should('include', '/dashboard/');
      },
      {
        cacheAcrossSpecs: true,
        validate() {
          cy.getCookie('refresh_csrf').should('exist');
          cy.getCookie(CACHED_ACCESS_COOKIE).then((cookie) => {
            expect(cookie, 'cached JWT cookie').to.not.be.null;
            cy.request({
              method: 'GET',
              url: '/api/v1/users/me/',
              headers: { Authorization: `Bearer ${cookie.value}` },
            })
              .its('status')
              .should('eq', 200);
          });
        },
      },
    );

    cy.getCookie(CACHED_ACCESS_COOKIE).then((cookie) => {
      if (cookie && cookie.value) {
        cy.intercept('POST', '/api/v1/auth/refresh/', {
          statusCode: 200,
          body: { access: cookie.value },
        }).as('sessionRefresh');
      }
    });
  });
});

/**
 * 3. Factory-Pattern Custom Command: cy.createClientEntity(overrides)
 *    Wraps the pure buildClient(overrides) factory and yields a unique client test object
 *    into the Cypress command chain.
 */
Cypress.Commands.add('createClientEntity', (overrides = {}) => {
  return cy.wrap(buildClient(overrides), { log: false });
});

/**
 * 4. Dual Custom Command: cy.getByTest(id)
 *    Enforces the project's primary selector strategy ([data-test="..."]) both globally
 *    and when chained off a parent element.
 */
Cypress.Commands.add('getByTest', { prevSubject: 'optional' }, (subject, id) => {
  const selector = `[data-test="${id}"]`;
  return subject ? cy.wrap(subject).find(selector) : cy.get(selector);
});

/**
 * 5. Child Custom Command: .normalizedText()
 *    Transforms a yielded DOM element into trimmed, single-spaced text for clean assertions.
 */
Cypress.Commands.add('normalizedText', { prevSubject: 'element' }, ($el) => {
  return $el.text().replace(/\s+/g, ' ').trim();
});
