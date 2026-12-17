import { LightningElement, api, track } from 'lwc';

export default class PaginatedDatatableContact extends LightningElement {
  @api keyField = 'Id';
  @api recordsJson;
  @api selectedFields;
  @api renderAsHtml = false;
  @api hideCheckboxes = false;
  @api pageSize = 10;
  @api currentPage = 1;
  @api totalCount;
  @api pageChangeOutput;
  @api maxHeight = '400px';
  @api title;
  @api zgCustomerId;
  @api ngpCustomerId;
  @api zgContactId;
  @api ngpContactId;

  @track allColumns = [];
  @track visibleColumns = [];
  @track allRecords = [];
  @track displayedRecords = [];

  get totalPages() {
    return Math.ceil(this.allRecords.length / this.pageSize) || 1;
  }

  get isFirstPage() {
    return this.currentPage === 1;
  }

  get isLastPage() {
    return this.currentPage === this.totalPages;
  }

  get hasRecords() {
    return this.displayedRecords.length > 0;
  }

  get showPagination() {
    return this.totalPages > 1;
  }

  get computedHeight() {
    return `max-height: ${this.maxHeight}; overflow-y: auto;`;
  }

  renderedCallback() {
    if (!this.renderAsHtml || !this.hasRecords) return;

    this.displayedRecords.forEach(record => {
      const container = this.template.querySelector(`[data-id="${record[this.keyField]}"]`);
      if (container && record.RecordDisplayHTML__c) {
        container.innerHTML = record.RecordDisplayHTML__c;
      }
    });
  }

  connectedCallback() {
    this.parseRecords();
  }

  parseRecords() {
    try {
      this.allRecords = JSON.parse(this.recordsJson) || [];
    } catch (e) {
      console.error('Invalid JSON input:', e);
      this.allRecords = [];
    }

    if (!this.renderAsHtml && this.selectedFields) {
      const fields = this.selectedFields.split(',').map(f => f.trim());
      this.allColumns = fields.map(field => ({
        label: this.formatLabel(field),
        fieldName: field,
        visible: true
      }));

      this.visibleColumns = this.allColumns.map(col => ({
        label: col.label,
        fieldName: col.fieldName,
        type: 'text'
      }));
    }

    this.updateDisplayedRecords();
  }

  formatLabel(fieldName) {
    return fieldName.replace(/__/g, '').replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  }

  updateDisplayedRecords() {
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.displayedRecords = this.allRecords.slice(start, end);
    this.pageChangeOutput = this.currentPage;
  }

  handlePrevious() {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.updateDisplayedRecords();
    }
  }

  handleNext() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.updateDisplayedRecords();
    }
  }

  handleColumnToggle(event) {
    const fieldName = event.target.name;
    const isChecked = event.target.checked;

    const column = this.allColumns.find(col => col.fieldName === fieldName);
    if (column) column.visible = isChecked;

    this.visibleColumns = this.allColumns
      .filter(col => col.visible)
      .map(col => ({
        label: col.label,
        fieldName: col.fieldName,
        type: 'text'
      }));
  }

  handleOpenCustomer() {
    console.log('Open Customer in Zengain clicked');
    // Add logic to open customer in Zengain
  }
}