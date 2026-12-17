import { LightningElement, api, track } from 'lwc';

export default class PaginatedDatatableCustomer extends LightningElement {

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
    @api ngpCustomerId;
    @api zgCustomerId;

    // Needed for new unified button
    @api recordId;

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
        const height = this.maxHeight && this.maxHeight.trim() ? this.maxHeight.trim() : '400px';
        return `max-height:${height}; overflow-y:auto;`;
    }

    connectedCallback() {
        this.parseRecords();
    }

    renderedCallback() {
        if (!this.renderAsHtml || !this.hasRecords) return;

        this.displayedRecords.forEach(record => {
            const container = this.template.querySelector(`[data-id="${record[this.keyField]}"]`);
            if (container && record.RecordDisplayHTML__c) {
                container.innerHTML = record.RecordDisplayHTML__c;
            }
        });

        // Auto-fit on double-click
        const table = this.template.querySelector('lightning-datatable');
        if (table && !this._autoFitAdded) {
            this._autoFitAdded = true;

            table.addEventListener('dblclick', (evt) => {
                const th = evt.target.closest('th');
                if (!th) return;

                const colIndex = [...th.parentNode.children].indexOf(th);
                const col = this.visibleColumns[colIndex];
                if (!col) return;

                const cells = this.template.querySelectorAll(`td[data-label="${col.label}"]`);
                let maxWidth = th.offsetWidth;

                cells.forEach(cell => {
                    const span = document.createElement('span');
                    span.style.visibility = 'hidden';
                    span.style.whiteSpace = 'nowrap';
                    span.innerText = cell.innerText;
                    document.body.appendChild(span);
                    maxWidth = Math.max(maxWidth, span.offsetWidth + 24);
                    document.body.removeChild(span);
                });

                th.style.width = `${maxWidth}px`;
            });
        }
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
        return fieldName.replace(/__/g, '').replace(/_/g, ' ')
            .replace(/\b\w/g, c => c.toUpperCase());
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
}