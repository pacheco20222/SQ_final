import loginPage from '../pages/LoginPage';
import { buildClient } from './factories/client.factory';

const CACHED_ACCESS_COOKIE = '__cy_access_token';

// Credentials come from cypress.env.json through cy.env(), never from the code.
const resolveCredentials = (emailArg, passwordArg) => {
  if (emailArg && passwordArg) {
    return cy.wrap({ email: emailArg, password: passwordArg }, { log: false });
  }
  return cy.env(['installerEmail', 'installerPassword'], { log: false }).then(({ installerEmail, installerPassword }) => ({
    email: emailArg || installerEmail,
    password: passwordArg || installerPassword,
  }));
};

// Parent command: cy.login() logs in through the UI form (LoginPage).
Cypress.Commands.add('login', (emailArg, passwordArg) => {
  resolveCredentials(emailArg, passwordArg).then(({ email, password }) => {
    loginPage.visit();
    loginPage.login(email, password);
  });
});

// Session command: cy.loginBySession() logs in once per user with cy.session().
// Repeated logins hit the 10/min throttle and refresh-token rotation, which made tests flaky.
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

// Factory command: cy.createClientEntity() yields a unique client from buildClient().
Cypress.Commands.add('createClientEntity', (overrides = {}) => {
  return cy.wrap(buildClient(overrides), { log: false });
});

// Dual command: cy.getByTest() works alone or chained from an element.
Cypress.Commands.add('getByTest', { prevSubject: 'optional' }, (subject, id) => {
  const selector = `[data-test="${id}"]`;
  return subject ? cy.wrap(subject).find(selector) : cy.get(selector);
});

// Child command: .normalizedText() returns the element text trimmed, single spaces.
Cypress.Commands.add('normalizedText', { prevSubject: 'element' }, ($el) => {
  return $el.text().replace(/\s+/g, ' ').trim();
});
