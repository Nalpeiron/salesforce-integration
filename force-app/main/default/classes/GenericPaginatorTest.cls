@IsTest
private class GenericPaginatorTest {
    @IsTest
    static void testGetPagedRecords() {
insert new Account(
    Name = 'Test Account 1',
    NGPCustomerID__c = 'TEST123-A'
);

insert new Account(
    Name = 'Test Account 2',
    NGPCustomerID__c = 'TEST123-B'
);

        GenericPaginator.Input input = new GenericPaginator.Input();
        input.objectApiName = 'Account';
        input.fieldList = 'Id,Name';
        input.pageSize = 1;
        input.pageNumber = 1;

        List<GenericPaginator.Input> inputList = new List<GenericPaginator.Input>{ input };

        Test.startTest();
        List<GenericPaginator.Output> results = GenericPaginator.getPagedRecords(inputList);
        Test.stopTest();

        System.assertEquals(1, results.size());
        System.assertEquals(1, results[0].result.records.size());
    }
}