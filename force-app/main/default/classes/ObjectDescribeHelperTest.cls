@IsTest
private class ObjectDescribeHelperTest {
    @IsTest
    static void testDescribeWithValidObject() {
        ObjectDescribeHelper.InputWrapper input = new ObjectDescribeHelper.InputWrapper();
        input.objectApiName = 'Account';

        List<ObjectDescribeHelper.InputWrapper> inputList = new List<ObjectDescribeHelper.InputWrapper>{ input };

        Test.startTest();
        List<List<ObjectDescribeHelper.ColumnDescriptor>> result = ObjectDescribeHelper.describe(inputList);
        Test.stopTest();

        System.assert(result[0].size() > 0, 'Expected field descriptors');
    }
}