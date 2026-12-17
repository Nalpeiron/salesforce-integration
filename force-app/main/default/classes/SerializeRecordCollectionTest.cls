@isTest
private class SerializeRecordCollectionTest {

    @isTest
    static void testWrapperInstantiation() {
        // Generate a 10-character alphanumeric string
        String randomId = generateRandomAlphaNumeric(10);

        // Create dummy ZGSignal__c records with required field
        List<ZGSignal__c> signals = new List<ZGSignal__c>{
            new ZGSignal__c(
                Name = 'Test Signal',
                NGPCustomerID__c = 'cust_cJr0sDemWEOuNFDGtcUlrg',
                ZGInsightID__c = randomId
            )
        };
        insert signals;

        // Instantiate InputWrapper and assign records
        RecordCollectionSerializer.InputWrapper input = new RecordCollectionSerializer.InputWrapper();
        input.records = [SELECT Id, Name, NGPCustomerID__c, ZGInsightID__c FROM ZGSignal__c WHERE Id IN :signals];

        // Instantiate OutputWrapper and assign JSON
        RecordCollectionSerializer.OutputWrapper output = new RecordCollectionSerializer.OutputWrapper();
        output.json = JSON.serialize(input.records);

        // Basic assertions
        System.assertNotEquals(null, input.records, 'InputWrapper should hold records');
        System.assert(output.json.contains('Test Signal'), 'OutputWrapper JSON should contain record data');
    }

    // Helper method
    private static String generateRandomAlphaNumeric(Integer length) {
    final String chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    String result = '';
    while (result.length() < length) {
        Integer raw = Crypto.getRandomInteger();
        Integer idx = Math.abs(Math.mod(raw, chars.length()));
        if (idx >= 0 && idx < chars.length()) {
            result += chars.substring(idx, idx + 1);
        }
    }
    return result;
    }
}