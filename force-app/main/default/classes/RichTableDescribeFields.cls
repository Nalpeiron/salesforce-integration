public with sharing class RichTableDescribeFields {

    public class FieldInfo {
        @InvocableVariable(label='Field API Name')
        public String apiName;

        @InvocableVariable(label='Field Label')
        public String label;

        @InvocableVariable(label='Field Type')
        public String type;
    }

    public class Result {
        @InvocableVariable(label='Fields')
        public List<FieldInfo> fields;
    }

    @InvocableMethod(label='Describe Object Fields')
    public static List<Result> run(List<String> objectApiNames) {
        List<Result> results = new List<Result>();

        for (String objectApiName : objectApiNames) {
            Result r = new Result();
            r.fields = new List<FieldInfo>();

            Schema.SObjectType sObjType = Schema.getGlobalDescribe().get(objectApiName);
            if (sObjType == null) {
                results.add(r);
                continue;
            }

            Map<String, Schema.SObjectField> fieldMap =
                sObjType.getDescribe().fields.getMap();

            for (String fieldName : fieldMap.keySet()) {
                Schema.DescribeFieldResult f = fieldMap.get(fieldName).getDescribe();

                FieldInfo info = new FieldInfo();
                info.apiName = fieldName;
                info.label   = f.getLabel();
                info.type    = String.valueOf(f.getType());

                r.fields.add(info);
            }

            results.add(r);
        }

        return results;
    }
}