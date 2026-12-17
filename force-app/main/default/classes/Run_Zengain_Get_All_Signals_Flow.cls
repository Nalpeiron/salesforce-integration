global class Run_Zengain_Get_All_Signals_Flow implements Schedulable {
    global void execute(SchedulableContext sc) {
        Flow.Interview.Zengain_Get_All_Signals flow = new Flow.Interview.Zengain_Get_All_Signals(new Map<String, Object>());
        flow.start();
    }
}