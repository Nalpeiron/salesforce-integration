@IsTest
private class FieldDescribeHelperTest {
    @IsTest
    static void testGetFields() {
        FieldDescribeHelper.InputWrapper input = new FieldDescribeHelper.InputWrapper();
        input.objectApiName = 'Account';

        List<FieldDescribeHelper.InputWrapper> inputList = new List<FieldDescribeHelper.InputWrapper>{ input };

        Test.startTest();
        List<List<FieldDescribeHelper.FieldOption>> result = FieldDescribeHelper.getFields(inputList);
        Test.stopTest();

        System.assertEquals(1, result.size());
        System.assert(result[0].size() > 0);
    }
}