import { LightningElement, wire, api } from 'lwc';
import { getRecord } from 'lightning/uiRecordApi';
import { getListUi } from 'lightning/uiListApi';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';

import NGP_CUSTOMER_ID from '@salesforce/schema/Account.NGPCustomerID__c';
import CONFIG_OBJECT from '@salesforce/schema/NGPConfig__c';
import BASE_URL from '@salesforce/schema/NGPConfig__c.BaseURL__c';

export default class btnNGPCustomer extends LightningElement {
    @api recordId;
    @api ngpCustomerId;

    _app;
    @api
    get app() {
        return this._app;
    }
    set app(value) {
        this._app = (value || '').toLowerCase();
    }

    BaseUrl;
    dataLoaded = false;

    @wire(getRecord, {
        recordId: '$recordId',
        fields: [NGP_CUSTOMER_ID]
    })
    wiredAccount({ data, error }) {
        if (data && !this.ngpCustomerId) {
            this.ngpCustomerId = data.fields?.NGPCustomerID__c?.value;
            this.updateDataLoaded();
        } else if (error) {
            this.showToast('Error', 'Failed to load account data: ' + JSON.stringify(error), 'error');
        }
    }

    @wire(getListUi, {
        objectApiName: CONFIG_OBJECT,
        listViewApiName: 'All',
        pageSize: 1
    })
    wiredConfigList({ data, error }) {
        if (data) {
            const firstConfig = Object.values(data.records.records)[0];
            if (firstConfig?.fields?.BaseURL__c) {
                this.BaseUrl = firstConfig.fields.BaseURL__c.value || '';
            }
            this.updateDataLoaded();
        } else if (error) {
            this.showToast('Error', 'Failed to load NGPConfig data: ' + JSON.stringify(error), 'error');
        }
    }

    updateDataLoaded() {
        this.dataLoaded = Boolean(this.ngpCustomerId) && Boolean(this.BaseUrl);
    }

    get isButtonDisabled() {
        return !this.dataLoaded;
    }

get buttonClass() {
    const map = {
        zentitle: 'zentitle-btn',
        zengain: 'zengain-btn',
        zenmeter: 'zenmeter-btn'
    };
    const dynamicClass = map[this.app] || 'default-btn';
    return `ngp-native-button ${dynamicClass}`;
}
    get appLabel() {
        if (!this.app) return '';
        return this.app.charAt(0).toUpperCase() + this.app.slice(1);
    }

    handleClick() {
        if (this.isButtonDisabled) {
            this.showToast('Info', 'Please wait—loading account and config data or missing valid URL...', 'info');
            return;
        }

        const base = this.BaseUrl.endsWith('/') ? this.BaseUrl : `${this.BaseUrl}/`;
        const url = `${base}${this.app}/customers/${this.ngpCustomerId}#details`;

        window.open(url, '_blank');
    }

    showToast(title, message, variant) {
        this.dispatchEvent(new ShowToastEvent({ title, message, variant }));
    }
}