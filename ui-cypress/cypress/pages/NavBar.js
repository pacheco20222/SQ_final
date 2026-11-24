/**
 * Page Object: NavBar (Sidebar & TopBar shell)
 *
 * Selector Strategy (Brief 4.F & Course UI Unit):
 *   1. [data-test="..."] attributes on TopBar, Sidebar, collapsible Comercial group, and route links.
 *   2. [aria-expanded] / [aria-controls] semantic attributes for verifying collapsible menu state.
 *   3. Main page headings ('main h1') justified as semantic landmark + heading level 1 for route verification.
 *   4. Zero nth-child or styling-class selectors.
 */
class NavBar {
  elements = {
    topBar: () => cy.get('[data-test="topbar"]'),
    topBarTitle: () => cy.get('[data-test="topbar-title"]'),
    userEmail: () => cy.get('[data-test="topbar-user-email"]'),
    userRoleBadge: () => cy.get('[data-test="topbar-user-role"]'),
    logoutButton: () => cy.get('[data-test="logout-button"]'),
    sidebar: () => cy.get('[data-test="sidebar"]'),
    commercialToggle: () => cy.get('[data-test="nav-commercial-toggle"]'),
    dashboardLink: () => cy.get('[data-test="nav-link-dashboard-installer"]'),
    assetsLink: () => cy.get('[data-test="nav-link-assets"]'),
    clientsLink: () => cy.get('[data-test="nav-link-quoting-clients"]'),
    projectsLink: () => cy.get('[data-test="nav-link-quoting"]'),
    catalogLink: () => cy.get('[data-test="nav-link-quoting-equipment"]'),
    // Semantic landmark heading justified for verifying target page title after SPA navigation
    mainHeading: () => cy.get('main h1'),
  };

  expandCommercialMenu() {
    this.elements.commercialToggle().then(($btn) => {
      if ($btn.attr('aria-expanded') !== 'true') {
        cy.wrap($btn).click();
      }
    });
  }

  navigateToAssets() {
    this.elements.assetsLink().click();
  }

  navigateToClients() {
    this.expandCommercialMenu();
    this.elements.clientsLink().click();
  }

  navigateToProjects() {
    this.expandCommercialMenu();
    this.elements.projectsLink().click();
  }

  navigateToCatalog() {
    this.expandCommercialMenu();
    this.elements.catalogLink().click();
  }

  logout() {
    this.elements.logoutButton().click();
  }
}

export default new NavBar();
