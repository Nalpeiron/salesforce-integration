public class GenericPaginator {
    public class Input {
        @InvocableVariable(label='Object API Name')
        public String objectApiName;

        @InvocableVariable(label='Field List (comma-separated)')
        public String fieldList;

        @InvocableVariable(label='Page Size')
        public Integer pageSize;

        @InvocableVariable(label='Page Number')
        public Integer pageNumber;
    }

    public class Output {
        @InvocableVariable(label='Paginated Result')
        public PaginatedResult result;
    }

    @InvocableMethod(label='Get Paged Records')
    public static List<Output> getPagedRecords(List<Input> inputList) {
        List<Output> results = new List<Output>();
        if (inputList.isEmpty()) return results;

        Input input = inputList[0];
        Integer pageSizeVal = input.pageSize != null ? input.pageSize : 10;
        Integer pageNumberVal = input.pageNumber != null ? input.pageNumber : 1;
        Integer offset = (pageNumberVal - 1) * pageSizeVal;

        String objectName = input.objectApiName;
        List<String> fields = input.fieldList != null
            ? input.fieldList.split(',')
            : new List<String>{ 'Id' };

        String fieldClause = String.join(fields, ',');
        String query = 'SELECT ' + fieldClause + ' FROM ' + objectName + ' LIMIT ' + pageSizeVal + ' OFFSET ' + offset;
        String countQuery = 'SELECT COUNT() FROM ' + objectName;

        List<SObject> records = Database.query(query);
        Integer totalCount = (Integer)Database.countQuery(countQuery);

        PaginatedResult result = new PaginatedResult();
        result.records = records;
        result.totalCount = totalCount;
        result.pageSize = pageSizeVal;       // ✅ corrected
        result.currentPage = pageNumberVal;  // ✅ corrected

        Output wrapper = new Output();
        wrapper.result = result;
        results.add(wrapper);
        return results;
    }
}