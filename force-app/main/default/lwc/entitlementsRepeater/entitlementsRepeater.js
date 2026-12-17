import { LightningElement, api, wire } from 'lwc';
import { getListUi } from 'lightning/uiListApi';

const CONFIG_OBJECT = 'NGPConfig__c';

export default class entitlementsRepeater extends LightningElement {

    /* ============================================================
       Flow Inputs
       ============================================================ */

    @api objectApiName = "Software_Entitlement__c";
    
    @api fieldApiNames =
        "Zentitle_Entitlement_ID__c,Zentitle_Entitlement_Group_ID__c";
    
    @api fieldLabels =
        "EntitlementID,Entitlement_Group_ID";

    @api recordsJson;
    @api scrollHeight;

    @api app = "zentitle";
    @api ngpCustomerId;
    @api recordId;
    @api logoUrl;
	zentitleEnabled = true;
    get logoUrl() {
        return `https://media.nalpeiron.com/sf/${this.app}-for-light-background.svg`;
    }
	
	@wire(getListUi, {
    objectApiName: CONFIG_OBJECT,
    listViewApiName: 'All',
    pageSize: 1
})
wiredConfigList({ data, error }) {

    console.log('NGPConfig wire fired');

    if (data) {

        const firstConfig =
            Object.values(data.records.records || {})[0];

        console.log('First Config', firstConfig);

        const enabled =
            firstConfig?.fields?.ZentitleEnabled__c?.value;

        console.log('ZentitleEnabled__c', enabled);

        this.zentitleEnabled = enabled === true;

        console.log(
            'zentitleEnabled',
            this.zentitleEnabled
        );
    }
    else if (error) {

        console.error(
            'Error loading NGPConfig',
            error
        );

        // fail open
        this.zentitleEnabled = true;
    }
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
        if (fieldName === "CreatedDate" || fieldName === "Expiry_Date__c" || fieldName === "Activation_Date__c"){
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

                    // Make Entitlement ID clickable
                    if (key === "Zentitle_Entitlement_ID__c" && formatted[key]) {
                        formatted[key] =
                            `<a href="/lightning/r/${this.objectApiName}/${row.Id}/view">${formatted[key]}</a>`;
                    }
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
	
	connectedCallback() {
    console.log('recordId', this.recordId);
    console.log('ngpCustomerId', this.ngpCustomerId);
}

    /* ============================================================
       HTML Rendering
       ============================================================ */

    renderedCallback() {
        this.template.querySelectorAll("td[data-field]").forEach(cell => {
            const value = cell.dataset.value || "";

            // If value contains HTML, render it as HTML
            if (value.includes("<") && value.includes(">")) {
                cell.innerHTML = value;
            } else {
                cell.textContent = value;
            }
        });
    }
}