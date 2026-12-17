public class PaginatedResult {
    @InvocableVariable(label='Records')
    public List<SObject> records;

    @InvocableVariable(label='Total Count')
    public Integer totalCount;

    @InvocableVariable(label='Page Size')
    public Integer pageSize;

    @InvocableVariable(label='Current Page')
    public Integer currentPage;
}