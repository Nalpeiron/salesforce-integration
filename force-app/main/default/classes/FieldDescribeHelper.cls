public class FieldDescribeHelper {
    public class FieldOption {
        @InvocableVariable(label='Label')
        public String label;

        @InvocableVariable(label='API Name')
        public String apiName;
    }

    public class InputWrapper {
        @InvocableVariable(label='Object API Name')
        public String objectApiName;
    }

    @InvocableMethod(label='Get Field Options')
    public static List<List<FieldOption>> getFields(List<InputWrapper> input) {
        List<FieldOption> options = new List<FieldOption>();
        if (input.isEmpty()) return new List<List<FieldOption>>{ options };

        Schema.SObjectType objType = Schema.getGlobalDescribe().get(input[0].objectApiName);
        if (objType == null) return new List<List<FieldOption>>{ options };

        for (Schema.SObjectField field : objType.getDescribe().fields.getMap().values()) {
            Schema.DescribeFieldResult f = field.getDescribe();
            FieldOption opt = new FieldOption();
            opt.label = f.getLabel();
            opt.apiName = f.getName();
            options.add(opt);
        }
        return new List<List<FieldOption>>{ options };
    }
}