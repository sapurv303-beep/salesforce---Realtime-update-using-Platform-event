import { LightningElement, wire } from 'lwc';
import { subscribe, unsubscribe, onError } from 'lightning/empApi';
import { notifyRecordUpdateAvailable } from 'lightning/uiRecordApi';
import getRecentRecords from '@salesforce/apex/RecordCardController.getRecentRecords';

export default class RecordDeatilPage extends LightningElement {
	recordId;
	subscription = {};
	channelName = '/event/Notify__e';
	wiredRecordsResult;
	objectApiName = 'Opportunity';
	records
	@wire(getRecentRecords, { objectApiName: '$objectApiName' })
	wiredRecords(result) {
		this.wiredRecordsResult = result;
		if (result.data) {
			console.log('Data lmk::', JSON.stringify(result.data));
			this.records = result.data;
		} else if (result.error) {
			console.error('Error fetching records:', result.error);
		}
	}

	connectedCallback() {
		console.log('connected callback called');
		this.handleSubscribe();
		this.registerErrorListener();
	}

	disconnectedCallback() {
		this.handleUnsubscribe();
	}

	handleSubscribe() {
		const messageCallback = async (response) => {
			console.log('Event received: ', JSON.stringify(response));
			this.subscription = response;
			const eventRecordId = response.data.payload.RecordId__c;
			await notifyRecordUpdateAvailable([{ recordId: eventRecordId }]);
		};
		subscribe(this.channelName, -1, messageCallback).then(async (response) => {
			console.log('subscribing :::', response);
		});
	}

	handleUnsubscribe() {
		unsubscribe(this.subscription, () => { });
	}

	registerErrorListener() {
		onError((error) => console.error(error));
	}
}