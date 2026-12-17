@IsTest
private class PaginatedResultTest {
    @IsTest
    static void testInstantiation() {
        PaginatedResult result = new PaginatedResult();
        result.records = new List<SObject>{
            new Account(Name = 'Test Account')
        };
        result.totalCount = 1;
        result.pageSize = 10;
        result.currentPage = 1;

        System.assertEquals(1, result.records.size(), 'Expected one record');
        System.assertEquals(1, result.totalCount, 'Total count mismatch');
        System.assertEquals(10, result.pageSize, 'Page size mismatch');
        System.assertEquals(1, result.currentPage, 'Current page mismatch');
    }
}