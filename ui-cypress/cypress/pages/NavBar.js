// Page object for the sidebar and top bar. data-test selectors; aria-expanded for the Comercial menu.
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
    // the page h1 confirms where we landed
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
