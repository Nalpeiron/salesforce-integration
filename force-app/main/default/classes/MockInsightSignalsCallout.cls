@isTest
global class MockInsightSignalsCallout implements HttpCalloutMock {
    global HTTPResponse respond(HTTPRequest req) {
        HttpResponse res = new HttpResponse();
        res.setStatusCode(200);
        res.setBody('{"signals": [{"id": "123", "name": "Mock Signal"}]}');
        return res;
    }
}