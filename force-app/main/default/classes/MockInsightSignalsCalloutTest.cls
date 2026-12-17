@isTest
private class MockInsightSignalsCalloutTest {
    @isTest
    static void testRespondMethod() {
        // Register the mock
        Test.setMock(HttpCalloutMock.class, new MockInsightSignalsCallout());

        // Prepare a dummy HTTP request
        HttpRequest req = new HttpRequest();
        req.setEndpoint('https://mock.endpoint.com');
        req.setMethod('GET');

        // Perform the callout
        Test.startTest();
        HttpResponse res = new Http().send(req);
        Test.stopTest();

        // Basic assertions to validate mock behavior
        System.assertEquals(200, res.getStatusCode(), 'Expected status code 200');
        System.assert(res.getBody().contains('Mock Signal'), 'Expected mock signal in response body');
    }
}