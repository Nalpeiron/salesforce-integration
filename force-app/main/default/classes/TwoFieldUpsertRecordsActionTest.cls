@IsTest
private class TwoFieldUpsertRecordsActionTest {

    @IsTest
    static void testUpsertWithoutMatchFields() {

        Account acct = new Account(
            Name = 'Test Account',
            NGPCustomerID__c = 'TEST-001'
        );

        TwoFieldUpsertRecordsAction.UpsertRequest req =
            new TwoFieldUpsertRecordsAction.UpsertRequest();

        req.records = new List<SObject>{ acct };

        Test.startTest();

        List<TwoFieldUpsertRecordsAction.UpsertResult> results =
            TwoFieldUpsertRecordsAction.upsertRecords(
                new List<TwoFieldUpsertRecordsAction.UpsertRequest>{ req }
            );

        Test.stopTest();

        System.assertEquals(1, results.size());

        Account inserted = [
            SELECT Id
            FROM Account
            WHERE NGPCustomerID__c = 'TEST-001'
            LIMIT 1
        ];

        System.assertNotEquals(null, inserted.Id);
    }

    @IsTest
    static void testSingleFieldUpsertUsingId() {

        Account acct = new Account(
            Name = 'Original',
            NGPCustomerID__c = 'TEST-002'
        );

        insert acct;

        acct.Name = 'Updated';

        TwoFieldUpsertRecordsAction.UpsertRequest req =
            new TwoFieldUpsertRecordsAction.UpsertRequest();

        req.records = new List<SObject>{ acct };
        req.primaryMatchField = 'Id';

        Test.startTest();

        TwoFieldUpsertRecordsAction.upsertRecords(
            new List<TwoFieldUpsertRecordsAction.UpsertRequest>{ req }
        );

        Test.stopTest();

        Account updated = [
            SELECT Name
            FROM Account
            WHERE Id = :acct.Id
        ];

        System.assertEquals('Updated', updated.Name);
    }

    @IsTest
    static void testTwoFieldMatchUpdatesExistingRecord() {

        Contact existing = new Contact(
            LastName = 'Smith Updated',
            Email = 'john@test.com'
        );

        insert existing;

        Contact incoming = new Contact(
            LastName = 'Smith Updated',
            Email = 'john@test.com'
        );

        TwoFieldUpsertRecordsAction.UpsertRequest req =
            new TwoFieldUpsertRecordsAction.UpsertRequest();

        req.records = new List<SObject>{ incoming };
        req.primaryMatchField = 'Email';
        req.secondaryMatchField = 'LastName';

        Test.startTest();

        TwoFieldUpsertRecordsAction.upsertRecords(
            new List<TwoFieldUpsertRecordsAction.UpsertRequest>{ req }
        );

        Test.stopTest();

        List<Contact> contacts = [
            SELECT Id
            FROM Contact
            WHERE Email = 'john@test.com'
        ];

        System.assertEquals(1, contacts.size());
    }

    @IsTest
    static void testTwoFieldMatchInsertsWhenNoMatchFound() {

        Contact existing = new Contact(
            LastName = 'Smith',
            Email = 'existing@test.com'
        );

        insert existing;

        Contact incoming = new Contact(
            LastName = 'Jones',
            Email = 'new@test.com'
        );

        TwoFieldUpsertRecordsAction.UpsertRequest req =
            new TwoFieldUpsertRecordsAction.UpsertRequest();

        req.records = new List<SObject>{ incoming };
        req.primaryMatchField = 'Email';
        req.secondaryMatchField = 'LastName';

        Test.startTest();

        TwoFieldUpsertRecordsAction.upsertRecords(
            new List<TwoFieldUpsertRecordsAction.UpsertRequest>{ req }
        );

        Test.stopTest();

        Integer countRecords = [
            SELECT COUNT()
            FROM Contact
            WHERE Email IN ('existing@test.com', 'new@test.com')
        ];

        System.assertEquals(2, countRecords);
    }

    @IsTest
    static void testTwoFieldMatchWithNullValue() {

        Contact incoming = new Contact(
            LastName = 'Missing Email'
        );

        TwoFieldUpsertRecordsAction.UpsertRequest req =
            new TwoFieldUpsertRecordsAction.UpsertRequest();

        req.records = new List<SObject>{ incoming };
        req.primaryMatchField = 'Email';
        req.secondaryMatchField = 'LastName';

        Test.startTest();

        TwoFieldUpsertRecordsAction.upsertRecords(
            new List<TwoFieldUpsertRecordsAction.UpsertRequest>{ req }
        );

        Test.stopTest();

        Contact inserted = [
            SELECT Id
            FROM Contact
            WHERE LastName = 'Missing Email'
            LIMIT 1
        ];

        System.assertNotEquals(null, inserted.Id);
    }
}