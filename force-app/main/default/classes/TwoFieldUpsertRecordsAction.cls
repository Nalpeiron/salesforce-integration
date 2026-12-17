public with sharing class TwoFieldUpsertRecordsAction {
    @InvocableMethod(
        label='Two-Field Upsert Records'
        description='Updates an existing record when matching records are found using the supplied match fields, otherwise inserts a new record.')
    public static List<UpsertResult> upsertRecords(List<UpsertRequest> request) {

        List<SObject> records = new List<SObject>();
        String primaryMatchFieldName;
        String secondaryMatchFieldName;

        for (UpsertRequest req : request) {
            primaryMatchFieldName = req.primaryMatchField;
            secondaryMatchFieldName = req.secondaryMatchField;
            records.addAll(req.records);
        }

        List<UpsertResult> results = new List<UpsertResult>();
        UpsertResult res = new UpsertResult();

        Schema.SObjectType sObjectType = records.get(0).getSObjectType();

        SObjectField primaryMatchField =
            getUpsertKeyField(sObjectType, primaryMatchFieldName);

        if (sObjectType != null) {

            List<SObject> castRecords =
                (List<SObject>)Type.forName('List<' + sObjectType + '>').newInstance();

            castRecords.addAll(records);

            // Original single-field behavior
            if (String.isBlank(secondaryMatchFieldName)) {

                if (primaryMatchField == null) {
                    Database.upsert(castRecords);
                } else {
                    Database.upsert(castRecords, primaryMatchField);
                }

            } else {

                // Two-field matching behavior
                for (SObject record : castRecords) {

                    Object primaryValue =
                        record.get(primaryMatchFieldName);

                    Object secondaryValue =
                        record.get(secondaryMatchFieldName);

                    if (primaryValue == null || secondaryValue == null) {
                        continue;
                    }

                    String soql =
                        'SELECT Id FROM ' + String.valueOf(sObjectType) +
                        ' WHERE ' + primaryMatchFieldName + ' = :primaryValue' +
                        ' AND ' + secondaryMatchFieldName + ' = :secondaryValue' +
                        ' LIMIT 1';

                    List<SObject> matchingRecords =
                        Database.query(soql);

                    if (!matchingRecords.isEmpty()) {
                        record.put('Id', matchingRecords[0].get('Id'));
                    }
                }

                Database.upsert(castRecords);
            }

            res.results = castRecords;
            results.add(res);
        }

        return results;
    }

    private static SObjectField getUpsertKeyField(
        Schema.SObjectType objectType,
        String fieldName) {

        if (String.isBlank(fieldName)) {
            return null;
        }

        Map<String, Schema.SObjectField> objectFields =
            objectType.getDescribe().fields.getMap();

        return objectFields.get(fieldName);
    }

    public class UpsertRequest {

        @InvocableVariable(label='Records to Upsert' required=true)
        public List<SObject> records;

        @InvocableVariable(
            label='Primary Match Field (Optional)')
        public String primaryMatchField;

        @InvocableVariable(
            label='Secondary Match Field (Optional)')
        public String secondaryMatchField;
    }

    public class UpsertResult {

        @InvocableVariable(
            label='Upserted Records')
        public List<SObject> results;
    }
}