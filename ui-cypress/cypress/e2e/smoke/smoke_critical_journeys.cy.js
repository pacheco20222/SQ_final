import users from '../../fixtures/users.json';
import loginPage from '../../pages/LoginPage';
import navBar from '../../pages/NavBar';
import clientsPage from '../../pages/ClientsPage';

/**
 * HelioFi OS — UI Smoke Test Suite (Gate Suite)
 *
 * Purpose: Broad, lightweight verification of critical end-to-end user journeys.
 * Gate Rule: Must pass 100% (5/5) before executing the UI Regression suite.
 */
describe('Smoke - HelioFi Critical UI Journeys', () => {
  before(() => {
    // Entry criterion check: verify frontend dev server responds HTTP 200 before running suite
    cy.request('/').its('status').should('eq', 200);
  });

  afterEach(() => {
    // Maintain strict test independence across runs
    cy.clearCookies();
    cy.clearLocalStorage();
  });

  it('UI-SM-01 [EP][Positive] renders login page and authentication controls', () => {
    // Arrange & Act
    loginPage.visit();
    loginPage.elements.emailInput().as('emailField');

    // Assert
    cy.url().should('include', '/login');
    cy.get('@emailField').should('be.visible').and('be.enabled');
    loginPage.elements.passwordInput().should('be.visible').and('be.enabled');
    loginPage.elements
      .submitButton()
      .should('be.visible')
      .and('be.enabled')
      .and('contain.text', 'Iniciar sesión');
    loginPage.elements
      .forgotPasswordLink()
      .should('be.visible')
      .and('have.attr', 'href', '/forgot-password');
  });

  // Synchronous fixture expansion (users.valid) with password sourced securely via Cypress 16 cy.env()
  users.valid.forEach(({ id, email, role, expectedRedirect }) => {
    it(`${id} [Decision Table][Positive] logs in with valid ${role} credentials`, () => {
      // Arrange
      cy.intercept('POST', '/api/v1/auth/login/').as('loginApi');

      // Act
      cy.env(['installerPassword'], { log: false }).then(({ installerPassword }) => {
        cy.login(email, installerPassword);
      });

      // Assert
      cy.wait('@loginApi').its('response.statusCode').should('eq', 200);
      cy.url().should('include', expectedRedirect);
      navBar.elements.topBar().should('be.visible');
      navBar.elements.userEmail().should('be.visible').and('have.text', email);
      navBar.elements.userRoleBadge().should('be.visible').and('have.text', role);
    });
  });

  it('UI-SM-03 [EP][Positive] navigates across main fleet and Commercial Cotizador sections', () => {
    // Arrange
    cy.loginBySession();
    cy.visit('/dashboard/installer');

    // Act & Assert — Fleet Assets
    navBar.navigateToAssets();
    cy.url().should('include', '/assets');
    navBar.elements.topBarTitle().should('be.visible').and('contain.text', 'Activos');

    // Act & Assert — Commercial -> Clients
    navBar.navigateToClients();
    cy.url().should('include', '/quoting/clients');
    clientsPage.elements.heading().should('be.visible').and('have.text', 'Clientes');

    // Act & Assert — Commercial -> Projects
    navBar.navigateToProjects();
    cy.url().should('include', '/quoting');
    navBar.elements.mainHeading().should('be.visible').and('have.text', 'Proyectos');

    // Act & Assert — Commercial -> Catalog
    navBar.navigateToCatalog();
    cy.url().should('include', '/quoting/equipment');
    navBar.elements.mainHeading().should('be.visible').and('have.text', 'Catálogo');
  });

  it('UI-SM-04 [EP][Positive] loads seeded Clients directory and opens New Client drawer', () => {
    // Arrange
    cy.loginBySession();
    cy.intercept('GET', /\/api\/v1\/quoting\/contacts\/(\?.*)?$/).as('getContacts');

    // Act
    clientsPage.visit();

    // Assert list loaded from API
    cy.wait('@getContacts').its('response.statusCode').should('eq', 200);
    clientsPage.elements.table().should('be.visible');
    clientsPage.elements.rows().should('have.length.at.least', 1);

    // Act & Assert drawer opens
    clientsPage.openCreateDrawer();
    clientsPage.elements.drawerDialog().should('be.visible');
    clientsPage.elements.drawerTitle().should('be.visible').and('have.text', 'Nuevo cliente');
    clientsPage.elements.nameInput().should('be.visible').and('be.enabled');
  });

  it('UI-SM-05 [State Transition][Positive] logs out authenticated installer and clears session cookie', () => {
    // Arrange: perform a fresh login dedicated to this logout lifecycle test
    cy.intercept('POST', '/api/v1/auth/logout/').as('logoutApi');
    cy.login();
    cy.url().should('include', '/dashboard/installer');

    // Act
    navBar.logout();

    // Assert
    cy.wait('@logoutApi').its('response.statusCode').should('be.oneOf', [200, 204]);
    cy.url().should('include', '/login');
    loginPage.elements.form().should('be.visible');
    cy.getCookie('refresh_csrf').should('be.null');
  });
});
