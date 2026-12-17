public class ObjectDescribeHelper {
    public class ColumnDescriptor {
        @InvocableVariable(label='Field Label')
        public String label;

        @InvocableVariable(label='Field Name')
        public String fieldName;

        @InvocableVariable(label='Type')
        public String type;
    }

    public class InputWrapper {
        @InvocableVariable(label='Object API Name')
        public String objectApiName;
    }

    @InvocableMethod(label='Describe Object Fields')
    public static List<List<ColumnDescriptor>> describe(List<InputWrapper> input) {
        List<ColumnDescriptor> result = new List<ColumnDescriptor>();
        if (input.isEmpty()) return new List<List<ColumnDescriptor>>{ result };

        Schema.SObjectType objType = Schema.getGlobalDescribe().get(input[0].objectApiName);
        if (objType == null) return new List<List<ColumnDescriptor>>{ result };

        for (Schema.SObjectField field : objType.getDescribe().fields.getMap().values()) {
            Schema.DescribeFieldResult f = field.getDescribe();
            ColumnDescriptor col = new ColumnDescriptor();
            col.label = f.getLabel();
            col.fieldName = f.getName();
            col.type = String.valueOf(f.getType());
            result.add(col);
        }
        return new List<List<ColumnDescriptor>>{ result };
    }
}