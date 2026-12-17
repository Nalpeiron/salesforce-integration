@IsTest
private class RichTableDescribeFieldsTest {

    @IsTest
    static void testDescribeSubscriptionFields() {
        // Use a standard object to guarantee fields exist
        List<String> input = new List<String>{ 'Account' };

        Test.startTest();
        List<RichTableDescribeFields.Result> results =
            RichTableDescribeFields.run(input);
        Test.stopTest();

        System.assertEquals(1, results.size(), 'One result expected');

        List<RichTableDescribeFields.FieldInfo> fields = results[0].fields;
        System.assert(fields.size() > 0, 'Account should have fields');

        Boolean foundName = false;
        for (RichTableDescribeFields.FieldInfo f : fields) {
            if (f.apiName == 'Name') {
                foundName = true;
                System.assertEquals('Account Name', f.label);
                System.assertEquals('STRING', f.type);
            }
        }
        System.assert(foundName, 'Name field should be present');
    }

    @IsTest
    static void testInvalidObject() {
        List<String> input = new List<String>{ 'NotARealObject__c' };

        List<RichTableDescribeFields.Result> results =
            RichTableDescribeFields.run(input);

        System.assertEquals(1, results.size());
        System.assertEquals(0, results[0].fields.size(),
            'Invalid object should return empty field list');
    }
}