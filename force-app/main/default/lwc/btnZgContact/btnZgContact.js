import {
    LightningElement,
    wire,
    api
}
from 'lwc';
import {
    getRecord
}
from 'lightning/uiRecordApi';
import {
    getListUi
}
from 'lightning/uiListApi';
import {
    ShowToastEvent
}
from 'lightning/platformShowToastEvent';

import ZG_CUSTOMER_ID from '@salesforce/schema/Contact.NGPCustomerID__c';
import ZG_CONTACT_ID from '@salesforce/schema/Contact.NGPContactID__c';
import ZENGAINCONFIG_OBJECT from '@salesforce/schema/NGPConfig__c';
import ZENGAIN_BASE_URL from '@salesforce/schema/NGPConfig__c.BaseURL__c';
import ZENGAINCONFIG_NAME from '@salesforce/schema/NGPConfig__c.Name';

export default class BtnZengainContact extends LightningElement {
     @ api recordId;
     @ api zgCustomerId;
     @ api ngpCustomerId;
     @ api zgContactId;
     @ api ngpContactId;
    BaseUrl;
    dataLoaded = false;

     @ wire(getRecord, {
        recordId: '$recordId',
        fields: [ZG_CUSTOMER_ID, ZG_CONTACT_ID]
    })
    wiredContact({
        data,
        error
    }) {
if (data && !this.ngpCustomerId && !this.ngpContactId) {
    this.ngpCustomerId = data.fields?.ngpCustomerId__c?.value;
    this.ngpContactId = data.fields?.ngpContactId__c?.value;
    console.log('Contact wire data:', JSON.stringify(data));
    console.log('Customer ID:', this.ngpCustomerId);
    console.log('Contact ID:', this.ngpContactId);
    this.updateDataLoaded();
}else if (error) {
            console.error('Contact wire error:', JSON.stringify(error));
            this.showToast('Error', 'Failed to load contact data: ' + JSON.stringify(error), 'error');
        }
    }

     @ wire(getListUi, {
        objectApiName : ZENGAINCONFIG_OBJECT,
        listViewApiName : 'All',
        pageSize : 1 // Fetch only one record
    })
    wiredConfigList({
        data,
        error
    }) {
        if (data) {
            if (data.records?.records?.length > 0) {
                const firstConfig = Object.values(data.records.records)[0];
                console.log('First ZengainConfig record:', JSON.stringify(firstConfig));
                console.log('ZengainConfig Name:', firstConfig.fields?.Name?.value);
                if (firstConfig.fields?.BaseURL__c) {
                    this.BaseUrl = firstConfig.fields.BaseURL__c.value || '';
                    console.log('Base URL:', this.BaseUrl);
                }
                this.updateDataLoaded();
            }
        } else if (error) {
            this.showToast('Error', 'Failed to load ZengainConfig data: ' + JSON.stringify(error), 'error');
        }
    }

    updateDataLoaded() {
        this.dataLoaded =
            Boolean(this.ngpCustomerId) &&
            Boolean(this.ngpContactId) &&
            Boolean(this.BaseUrl);
        console.log('Base URL:', this.BaseUrl);
        console.log('Customer ID:', this.ngpCustomerId);
        console.log('Contact ID:', this.ngpContactId);
        console.log('Data Loaded:', this.dataLoaded);
    }

    get isButtonDisabled() {
        return !this.dataLoaded;
    }

    connectedCallback() {
        console.log('Received ngpCustomerId from Flow:', this.ngpCustomerId);
        console.log('Received ngpContactId from Flow:', this.ngpContactId);
    }

    handleClick() {
        if (this.isButtonDisabled) {
            this.showToast('Info', 'Please wait—loading contact and config data or missing valid URL...', 'info');
            return;
        }

        const base = this.BaseUrl.endsWith('/')
             ? this.BaseUrl
             : `${this.BaseUrl}/`;

        const url = `${base}zengain/customers/${this.ngpCustomerId}/contact/${this.ngpContactId}`;

        console.log('Opening URL:', url);
        window.open(url, '_blank');
    }

    showToast(title, message, variant) {
        this.dispatchEvent(
            new ShowToastEvent({
                title,
                message,
                variant
            }));
    }
}