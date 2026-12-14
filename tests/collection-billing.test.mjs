import assert from 'node:assert/strict';
import test from 'node:test';
import axios from 'axios';
import { getPaidAmount, getCollectionDepartmentTotals, getCollectionGeoTotals, getCollectionClientTotals, getCollectionBillingParams, getCollectionLoanTypeOptions, getCollectionMonthRange } from '../app/utils/collection-billing.ts';

test('reads department-first hierarchy without adding grouping or client totals again', () => {
    const branch = {
        branch: 'Main Office',
        total_billed: -1000,
        total_cash_payment: -600,
        total_non_cash_payment: -200,
        departments: [{
            department: 'Aklan Satellite',
            billed: -1000,
            cash_payment: -600,
            non_cash_payment: -200,
            geos: [{
                geo: 'Grouping A', billed: -1000, cash_payment: -600, non_cash_payment: -200,
                clients: [{ client_id: 1, client_name: 'Sample Client', billed: -1000, cash_payment: -600, non_cash_payment: -200 }],
            }],
        }],
    };
    assert.equal(Math.abs(getPaidAmount(branch)), 800);
    assert.deepEqual(getCollectionDepartmentTotals([branch]).get('Aklan Satellite'), {
        paid: 800, billed: 1000, geos: ['Grouping A'],
    });
});

test('combines repeated departments and keeps their grouping names unique', () => {
    const department = {
        department: 'Main Office', billed: -100, cash_payment: -60, non_cash_payment: -20,
        geos: [{ geo: 'Grouping A' }, { geo: 'Grouping A' }],
    };
    const branches = [
        { branch: 'Branch A', departments: [department] },
        { branch: 'Branch B', departments: [{ ...department, geos: [{ geo: 'Grouping B' }] }] },
    ];
    assert.deepEqual(getCollectionDepartmentTotals(branches).get('Main Office'), {
        paid: 160, billed: 200, geos: ['Grouping A', 'Grouping B'],
    });
});

test('uses split payments even when zero and nets adjustments before display conversion', () => {
    assert.equal(getPaidAmount({ total_cash_payment: 0, total_non_cash_payment: 0, total_paid: 999 }), 0);
    assert.equal(getPaidAmount({ cash_payment: -100, non_cash_payment: 20 }), -80);
    assert.equal(getPaidAmount({ non_cash_payment: -25 }), -25);
    assert.equal(getPaidAmount({ total_paid: -50 }), -50);
});

test('handles empty departments and missing grouping lists', () => {
    assert.equal(getCollectionDepartmentTotals([]).size, 0);
    assert.equal(getCollectionDepartmentTotals([{ branch: 'Empty' }]).size, 0);
    assert.deepEqual(getCollectionDepartmentTotals([{
        branch: 'Main Office', departments: [{ department: 'Main Office', billed: 0 }],
    }]).get('Main Office'), { paid: 0, billed: 0, geos: [] });
});

test('grouping columns use grouping amounts, combine repeats and exclude other departments', () => {
    const branches = [{ branch: 'Main Office', departments: [
        { department: 'Aklan Satellite', billed: -9999, geos: [
            { geo: 'Grouping A', billed: 0, cash_payment: -2000, non_cash_payment: 0,
                clients: [{ billed: -9999, cash_payment: -9999 }] },
            { geo: 'Grouping B', billed: -150.25, cash_payment: 0, non_cash_payment: -100.50 },
        ] },
        { department: 'Aklan Satellite', geos: [
            { geo: 'Grouping A', billed: -25, cash_payment: -50, non_cash_payment: -10 },
        ] },
        { department: 'Other Satellite', geos: [
            { geo: 'Grouping A', billed: -9999, cash_payment: -9999 },
        ] },
    ] }];
    const groupings = getCollectionGeoTotals(branches, 'Aklan Satellite');
    assert.deepEqual(groupings, [
        { geo: 'Grouping A', billed: 25, cash_payment: 2050, non_cash_payment: 10 },
        { geo: 'Grouping B', billed: 150.25, cash_payment: 0, non_cash_payment: 100.50 },
    ]);
    assert.deepEqual(getCollectionGeoTotals(branches, 'Missing'), []);
    assert.deepEqual(getCollectionGeoTotals([{ departments: [{ department: 'Empty' }] }], 'Empty'), []);
    assert.deepEqual(JSON.parse(JSON.stringify(groupings)), groupings);
});

test('client drilldown selects the department and grouping and combines repeated client IDs', () => {
    const client = { client_id: 697061, client_name: 'Sample Client', billed: 0, cash_payment: -2000, non_cash_payment: 0 };
    const branches = [{ branch: 'Main Office', departments: [
        { department: 'Aklan Satellite', geos: [
            { geo: 'Grouping A', clients: [client] },
            { geo: 'Grouping A', clients: [{ ...client, billed: -25, cash_payment: -50, non_cash_payment: -10 }] },
            { geo: 'Grouping B', clients: [{ ...client, cash_payment: -9999 }] },
        ] },
        { department: 'Other Satellite', geos: [{ geo: 'Grouping A', clients: [{ ...client, cash_payment: -9999 }] }] },
    ] }];
    assert.deepEqual(getCollectionClientTotals(branches, 'Aklan Satellite', 'Grouping A'), [
        { client_id: 697061, client_name: 'Sample Client', billed: 25, cash_payment: 2050, non_cash_payment: 10 },
    ]);
    assert.deepEqual(getCollectionClientTotals(branches, 'Aklan Satellite', 'Missing'), []);
    assert.deepEqual(getCollectionClientTotals([], 'Aklan Satellite', 'Grouping A'), []);
});

test('client drilldown keeps different IDs even when names match and handles missing lists', () => {
    const branches = [{ branch: 'Main Office', departments: [{ department: 'Aklan Satellite', geos: [
        { geo: 'Grouping A', clients: [
            { client_id: 1, client_name: 'Same Name', billed: -10, cash_payment: 0, non_cash_payment: 0 },
            { client_id: 2, client_name: 'Same Name', billed: 0, cash_payment: 0, non_cash_payment: -20 },
        ] },
        { geo: 'Empty' },
    ] }] }];
    assert.equal(getCollectionClientTotals(branches, 'Aklan Satellite', 'Grouping A').length, 2);
    assert.deepEqual(getCollectionClientTotals(branches, 'Aklan Satellite', 'Empty'), []);
});

test('billing request defaults to all satellites with numeric year and single month', () => {
    const params = getCollectionBillingParams('2024', '11');
    assert.deepEqual(params, { year: 2024, month: 11, slt_code: 'null' });
    const uri = axios.getUri({ url: '/billing/department', params });
    assert.equal(uri, '/billing/department?year=2024&month=11&slt_code=null');
    assert.equal(uri.includes('slt_code=null'), true);
    assert.equal(getCollectionBillingParams(2024, 11, null).slt_code, 'null');
});

test('billing request preserves all-year and month-range selection', () => {
    assert.deepEqual(getCollectionBillingParams(2026, 0), { year: 2026, month: 0, slt_code: 'null' });
    assert.deepEqual(getCollectionBillingParams(2026, '1-11'), { year: 2026, month: '1-11', slt_code: 'null' });
});

test('billing request can carry an explicit satellite code without changing it', () => {
    const params = getCollectionBillingParams(2024, 11, '0012');
    assert.equal(params.slt_code, '0012');
    assert.equal(axios.getUri({ url: '/billing/department', params }), '/billing/department?year=2024&month=11&slt_code=0012');
    assert.equal(getCollectionBillingParams(2024, 11, 0).slt_code, 0);
});

test('loan-type options combine repeated codes and retain useful descriptions', () => {
    const options = getCollectionLoanTypeOptions([
        { slc_code: 12, slt_code: 2, description: 'Prodctv Loan', description_2: 'Productive Loan' },
        { slc_code: 12, slt_code: 1, description: 'Provident', description_2: 'Provident Loan' },
        { slc_code: 12, slt_code: 1, description: 'Provident', description_2: 'Provident Loan' },
        { slc_code: 12, slt_code: 2, description: 'Productive', description_2: null },
        { slc_code: 12, slt_code: 3, description: '', description_2: null },
    ]);
    assert.deepEqual(options, [
        { value: '1', label: 'Provident Loan (SLT 1)' },
        { value: '2', label: 'Productive Loan / Productive (SLT 2)' },
        { value: '3', label: 'SLT 3' },
    ]);
    assert.deepEqual(getCollectionLoanTypeOptions([]), []);
});

test('collection date filter restores single months and ranges and rejects invalid URLs', () => {
    assert.deepEqual(getCollectionMonthRange('11', 0), [10, 10]);
    assert.deepEqual(getCollectionMonthRange('2-11', 0), [1, 10]);
    for (const invalid of [null, '', '0', '13', '11-2', '2-3-4', 'abc']) {
        assert.deepEqual(getCollectionMonthRange(invalid, 5), [5, 5]);
    }
});

test('selected loan type and period survive drilldown query parameters', () => {
    const url = new URLSearchParams({ year: '2024', month: '2-11', slt_code: '1' });
    url.set('geo', 'A grouping & name');
    assert.deepEqual(getCollectionBillingParams(url.get('year'), url.get('month'), url.get('slt_code')), {
        year: 2024, month: '2-11', slt_code: '1',
    });
    url.set('slt_code', 'null');
    assert.equal(getCollectionBillingParams(url.get('year'), url.get('month'), url.get('slt_code')).slt_code, 'null');
});

test('client contact details survive repeated records with blank or missing contact fields', () => {
    const branches = [{ departments: [{ department: 'Test Department', geos: [{ geo: 'Test Group', clients: [
        { client_id: 1, client_name: 'Test Client', billed: -10, contact_number: ' 09123456789 ', email_address: ' test@example.com ' },
        { client_id: 1, client_name: 'Test Client', billed: -20, contact_number: '', email_address: null },
        { client_id: 2, client_name: 'No Contacts', billed: 0, contact_number: null, email_address: '   ' },
    ] }] }] }];
    const rows = getCollectionClientTotals(branches, 'Test Department', 'Test Group');
    assert.equal(rows[0].contact_number, '09123456789');
    assert.equal(rows[0].email_address, 'test@example.com');
    assert.equal(rows[0].billed, 30);
    assert.equal(rows[1].contact_number, undefined);
    assert.equal(rows[1].email_address, undefined);
});
