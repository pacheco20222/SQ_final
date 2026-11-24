/**
 * Page Object: ClientsPage (Cotizador -> Clientes / Contacts CRM)
 *
 * Selector Strategy (Brief 4.F & Course UI Unit):
 *   1. [data-test="..."] attributes for page controls, table rows, drawer inputs, buttons, and error banners.
 *   2. Semantic #id selectors (#quoting-drawer-title, #contact-name-error, #contact-email-error, #contact-access-help)
 *      existing natively in the HelioFi accessible form components.
 *   3. ARIA role selectors ([role="dialog"]) for modal drawer container checks.
 *   4. Scoped interactions with .within() inside [data-test="client-form"] and [data-test="confirm-dialog"].
 *   5. cy.contains('[data-test="client-row"]', name) justified to locate a dynamic row by unique entity name
 *      rather than brittle row indexes (nth-child).
 */
class ClientsPage {
  elements = {
    heading: () => cy.get('[data-test="clients-heading"]'),
    newClientButton: () => cy.get('[data-test="new-client-button"]'),
    searchInput: () => cy.get('[data-test="clients-search-input"]'),
    table: () => cy.get('[data-test="clients-table"]'),
    rows: () => cy.get('[data-test="client-row"]'),
    emptyState: () => cy.get('[data-test="clients-empty-state"]'),
    loadErrorBanner: () => cy.get('[data-test="load-error-banner"]'),
    loadErrorMessage: () => cy.get('[data-test="load-error-message"]'),
    loadErrorRetryButton: () => cy.get('[data-test="load-error-retry"]'),

    // Drawer & Client Form
    drawerDialog: () => cy.get('[role="dialog"]'),
    drawerTitle: () => cy.get('#quoting-drawer-title'),
    clientForm: () => cy.get('[data-test="client-form"]'),
    nameInput: () => cy.get('[data-test="client-name-input"]'),
    emailInput: () => cy.get('[data-test="client-email-input"]'),
    phoneInput: () => cy.get('[data-test="client-phone-input"]'),
    notesInput: () => cy.get('[data-test="client-notes-input"]'),
    createAccessCheckbox: () => cy.get('[data-test="client-create-access-checkbox"]'),
    saveButton: () => cy.get('[data-test="client-save-button"]'),
    cancelButton: () => cy.get('[data-test="client-cancel-button"]'),
    saveErrorAlert: () => cy.get('[data-test="client-save-error"]'),
    nameFieldError: () => cy.get('#contact-name-error'),
    emailFieldError: () => cy.get('#contact-email-error'),
    emailLockedNotice: () => cy.contains('[data-test="client-form"] p', 'El correo no se puede cambiar mientras el cliente tiene acceso.'),

    // ConfirmDialog (Delete & Discard unsaved changes)
    confirmDialog: () => cy.get('[data-test="confirm-dialog"]'),
    confirmDialogTitle: () => cy.get('[data-test="confirm-dialog-title"]'),
    confirmDialogMessage: () => cy.get('[data-test="confirm-dialog-message"]'),
    confirmButton: () => cy.get('[data-test="confirm-dialog-confirm"]'),
    cancelDialogButton: () => cy.get('[data-test="confirm-dialog-cancel"]'),
  };

  visit() {
    cy.visit('/quoting/clients');
  }

  openCreateDrawer() {
    this.elements.newClientButton().click();
  }

  /**
   * Fills the Client Drawer form scoped inside [data-test="client-form"].
   * Supports unchecking portal access invitation so pure CRM tests do not send setup emails.
   */
  fillClientForm({ name, email, phone, notes, createAccess = false }) {
    this.elements.clientForm().within(() => {
      this.elements.nameInput().clear();
      if (name !== undefined && name !== '') {
        this.elements.nameInput().type(name, { delay: name.length > 80 ? 0 : 10 });
      }

      this.elements.emailInput().then(($el) => {
        if (!$el.prop('readOnly')) {
          cy.wrap($el).clear();
          if (email) {
            cy.wrap($el).type(email);
          }
        }
      });

      this.elements.phoneInput().clear();
      if (phone) {
        this.elements.phoneInput().type(phone);
      }

      this.elements.notesInput().clear();
      if (notes) {
        this.elements.notesInput().type(notes);
      }

      if (email && !createAccess) {
        cy.root().then(($form) => {
          const $cb = $form.find('[data-test="client-create-access-checkbox"]');
          if ($cb.length > 0 && !$cb.prop('disabled') && $cb.prop('checked')) {
            cy.wrap($cb).uncheck();
          }
        });
      }
    });
  }

  submitClientForm() {
    this.elements.clientForm().within(() => {
      this.elements.saveButton().click();
    });
  }

  searchByTerm(term) {
    this.elements.searchInput().clear();
    if (term) {
      this.elements.searchInput().type(term);
    }
  }

  rowByName(name) {
    return cy.contains('[data-test="client-row"]', name);
  }

  clickEditOnRow(name) {
    this.rowByName(name).within(() => {
      cy.get('[data-test="client-edit-button"]').click();
    });
  }

  clickDeleteOnRow(name) {
    this.rowByName(name).within(() => {
      cy.get('[data-test="client-delete-button"]').click();
    });
  }

  confirmDialogAction() {
    this.elements.confirmDialog().within(() => {
      this.elements.confirmButton().click();
    });
  }

  cancelDialogAction() {
    this.elements.confirmDialog().within(() => {
      this.elements.cancelDialogButton().click();
    });
  }
}

export default new ClientsPage();
