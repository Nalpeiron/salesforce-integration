public class SerializeRecordCollection {
    public class InputWrapper {
        @InvocableVariable
        public List<SObject> records;
    }

    public class OutputWrapper {
        @InvocableVariable
        public String json;
    }

    @InvocableMethod
    public static List<OutputWrapper> serialize(List<InputWrapper> inputs) {
        List<OutputWrapper> results = new List<OutputWrapper>();
        if (inputs.isEmpty()) return results;

        OutputWrapper out = new OutputWrapper();
        out.json = JSON.serialize(inputs[0].records);
        results.add(out);
        return results;
    }
}