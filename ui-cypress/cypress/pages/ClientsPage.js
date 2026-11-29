// Page object for Clientes (CRM). Selectors: data-test first, then #id, then [role].
// Rows are found by client name with cy.contains, never by position.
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

    // drawer and form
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

    // confirm dialog (delete, discard changes)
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

  // fills the form; portal access stays unchecked so no invitation email is sent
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
