import { LightningElement, api } from 'lwc';

export default class subscriptionsRepeater extends LightningElement {

    /* ============================================================
       Flow Inputs
       ============================================================ */

    @api objectApiName = "ZMSubscription__c";

    @api fieldApiNames =
        "ZMSubscriptionID__c,CreatedDate,ExpiryDate__c,Status__c,trial__c,Offering__c,SKU__c";

    @api fieldLabels =
        "SubscriptionID,Created Date,Expiry Date,Status,Trial,Offering,SKU";

    @api recordsJson;
    @api scrollHeight;

    // YOU set this manually (or Flow sets it)
    @api app = "zenmeter";

     @api ngpCustomerId;
    @api recordId;
    // Logo is derived from the app value
@api logoUrl;   // satisfies Flow metadata

get logoUrl() { // provides your computed value
    return `https://media.nalpeiron.com/sf/${this.app}-for-light-background.svg`;
    }


    /* ============================================================
       Layout
       ============================================================ */

    get computedScrollStyle() {
        return `max-height:${this.scrollHeight || '400px'};`;
    }

    /* ============================================================
       Table Columns + Rows
       ============================================================ */

    formatValue(fieldName, value) {
        if (!value) return "";
        if (fieldName === "CreatedDate" || fieldName === "ExpiryDate__c") {
            return value.split("T")[0];
        }
        return value;
    }

    get columns() {
        const apiNames = (this.fieldApiNames || '')
            .split(',')
            .map(s => s.trim())
            .filter(Boolean);

        const labels = (this.fieldLabels || '')
            .split(',')
            .map(s => s.trim());

        return apiNames.map((apiName, idx) => ({
            label: labels[idx] || apiName,
            fieldName: apiName
        }));
    }

    get rows() {
        if (this.sortedData) return this.sortedData;
        if (!this.recordsJson) return [];

        try {
            const parsed = JSON.parse(this.recordsJson);
            return parsed.map(row => {
                const formatted = {};
                for (const key of Object.keys(row)) {
                    formatted[key] = this.formatValue(key, row[key]);
                }
                return formatted;
            });
        } catch {
            return [];
        }
    }

    /* ============================================================
       Column Resizing
       ============================================================ */

    columnWidths = {};
    sortedData = null;

    getColumnStyle(fieldName) {
        const w = this.columnWidths[fieldName];
        return w ? `width:${w}px;` : '';
    }

    handleResize(event) {
        const th = event.target.parentElement;
        const field = th.dataset.field;

        const startX = event.clientX;
        const startWidth = th.offsetWidth;

        const onMouseMove = (e) => {
            let newWidth = startWidth + (e.clientX - startX);
            newWidth = Math.max(80, Math.min(500, newWidth));
            th.style.width = `${newWidth}px`;
            this.columnWidths[field] = newWidth;
        };

        const onMouseUp = () => {
            document.removeEventListener('mousemove', onMouseMove);
            document.removeEventListener('mouseup', onMouseUp);
        };

        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseup', onMouseUp);
    }

    autoFitColumn(event) {
        const th = event.target.parentElement;
        const field = th.dataset.field;

        const cells = this.template.querySelectorAll(`td[data-field="${field}"]`);
        let maxWidth = th.offsetWidth;

        cells.forEach(cell => {
            const w = cell.scrollWidth + 24;
            if (w > maxWidth) maxWidth = w;
        });

        maxWidth = Math.max(80, Math.min(500, maxWidth));

        th.style.width = `${maxWidth}px`;
        this.columnWidths[field] = maxWidth;
    }

    /* ============================================================
       Sorting
       ============================================================ */

    sortAsc(event) {
        const field = event.target.dataset.field;
        this.sortedData = [...this.rows].sort((a, b) => this.compareValues(a[field], b[field]));
    }

    sortDesc(event) {
        const field = event.target.dataset.field;
        this.sortedData = [...this.rows].sort((a, b) => this.compareValues(b[field], a[field]));
    }

    compareValues(a, b) {
        if (this.isDate(a) && this.isDate(b)) {
            return new Date(a) - new Date(b);
        }

        if (!isNaN(a) && !isNaN(b)) {
            return Number(a) - Number(b);
        }

        return (a || "").localeCompare(b || "");
    }

    isDate(value) {
        return /^\d{4}-\d{2}-\d{2}$/.test(value);
    }
}