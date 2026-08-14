trigger PublishOpportunityUpdate on Opportunity (after update) {
    List<Notify__e> eventsToPublish = new List<Notify__e>();
    for (Opportunity opp : Trigger.new) {
        Notify__e notifyEvent = new Notify__e(
            RecordId__c = opp.Id,
            Message__c = 'Opportunity updated: ' + opp.Name
        );
        eventsToPublish.add(notifyEvent);
    }
    if (!eventsToPublish.isEmpty()) {
        List<Database.SaveResult> results = EventBus.publish(eventsToPublish);
        for (Database.SaveResult sr : results) {
            if (!sr.isSuccess()) {
                for(Database.Error err : sr.getErrors()) {
                    System.debug('Error publishing event: ' + err.getStatusCode() + ' - ' + err.getMessage());
                }
            }
        }
    }
}