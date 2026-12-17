import { LightningElement, api } from 'lwc';
import { NavigationMixin } from 'lightning/navigation';
import { encodeDefaultFieldValues } from 'lightning/pageReferenceUtils';

export default class BtnCreateEntitlement extends NavigationMixin(LightningElement) {

    _app;

    @api recordId;
    @api ngpCustomerId;

    @api
    get app() {
        return this._app;
    }

    set app(value) {
        this._app = (value || '').toLowerCase();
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

handleClick() {
	

    console.log('recordId:', this.recordId);
    console.log('ngpCustomerId:', this.ngpCustomerId);

    const defaultFieldValues = encodeDefaultFieldValues({
        NGPCustomerID__c: this.ngpCustomerId,
        Account__c: this.recordId
    });

    console.log(defaultFieldValues);

    this[NavigationMixin.Navigate]({
        type: 'standard__objectPage',
        attributes: {
            objectApiName: 'Software_Entitlement__c',
            actionName: 'new'
        },
        state: {
            defaultFieldValues
        }
    });
}
}