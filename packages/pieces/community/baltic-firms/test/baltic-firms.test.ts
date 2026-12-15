import { afterEach, describe, expect, it, vi } from 'vitest';
import { HttpMethod, HttpRequest, httpClient } from '@activepieces/pieces-common';
import { AppConnectionType, InputPropertyMap, StaticPropsValue } from '@activepieces/pieces-framework';
import { createMockActionContext } from '../../../framework/src/lib/test';
import { balticFirms } from '../src';
import { getCompanyAction } from '../src/lib/actions/get-company';
import { searchCompaniesAction } from '../src/lib/actions/search-companies';

const BASE = 'https://www.balticfirms.eu/api/v1';
const auth = { type: AppConnectionType.SECRET_TEXT, secret_text: 'bf-test-key' };

const company = {
  id: '10234957',
  country: 'ee',
  name: 'Example AS',
  status: 'active',
  status_code: 'active',
  address: 'Harju maakond, Tallinn, Example tee 1',
  founded: '1997-08-05',
  type: 'jsc',
  legal_form: 'jsc',
  legal_form_label: 'Public limited company',
  vat_codes: ['EE100000000'],
  industry: 'Telecommunication',
  primary_nace: '61.10',
  employees: 1300,
  employees_period: '2026-Q3',
  financials: { revenue: 363164000, profit: 69590000, year: '2025' },
  city: 'Tallinn',
  region: 'Harju County',
  postal_code: '15033',
  inactive_date: null,
  lei: null,
  share_capital: { amount_eur: 500000 },
  contacts: { websites: ['https://example.ee/'] },
  data_changed_on: '2026-11-25',
  url: 'https://www.balticfirms.eu/en/company/ee/10234957-example-as',
};

afterEach(() => {
  vi.restoreAllMocks();
});

function actionContext<Props extends InputPropertyMap>({ propsValue }: { propsValue: StaticPropsValue<Props> }) {
  return { ...createMockActionContext<Props>({ propsValue }), auth };
}

function mockResponse(body: unknown) {
  return vi.spyOn(httpClient, 'sendRequest').mockResolvedValue({ status: 200, headers: {}, body });
}

function sentRequest(spy: ReturnType<typeof mockResponse>): HttpRequest {
  return spy.mock.calls[0][0] as HttpRequest;
}

describe('baltic-firms piece', () => {
  it('registers both actions and the custom API call', () => {
    expect(Object.keys(balticFirms.actions())).toEqual(
      expect.arrayContaining(['search_companies', 'get_company', 'custom_api_call']),
    );
  });

  it('search sends the query, filters and key, and flattens rows', async () => {
    const spy = mockResponse({ count: 1, total_count: 1, next_cursor: null, data: [company] });
    const rows = await searchCompaniesAction.run(
      actionContext({ propsValue: { query: ' Example ', country: 'ee', status: 'active', limit: 5 } }) as never,
    );
    const req = sentRequest(spy);
    expect(req.method).toBe(HttpMethod.GET);
    expect(req.url).toBe(`${BASE}/companies`);
    expect(req.headers).toMatchObject({ 'X-API-Key': 'bf-test-key' });
    expect(req.queryParams).toEqual({ q: 'Example', country: 'ee', status: 'active', limit: '5' });
    expect(rows).toEqual([
      expect.objectContaining({
        registration_code: '10234957',
        name: 'Example AS',
        legal_form: 'Public limited company',
        vat_codes: 'EE100000000',
        revenue_eur: 363164000,
        financial_year: '2025',
        share_capital_eur: 500000,
        websites: 'https://example.ee/',
      }),
    ]);
  });

  it('search clamps the limit and leaves out empty filters', async () => {
    const spy = mockResponse({ count: 0, total_count: 0, next_cursor: null, data: [] });
    const rows = await searchCompaniesAction.run(
      actionContext({ propsValue: { query: 'x', country: undefined, status: undefined, limit: 500 } }) as never,
    );
    expect(sentRequest(spy).queryParams).toEqual({ q: 'x', limit: '50' });
    expect(rows).toEqual([]);
  });

  it('get company calls the single-company route', async () => {
    const spy = mockResponse(company);
    const row = await getCompanyAction.run(
      actionContext({ propsValue: { country: 'ee', registration_code: ' 10234957 ' } }) as never,
    );
    expect(sentRequest(spy).url).toBe(`${BASE}/companies/ee/10234957`);
    expect(row).toMatchObject({ registration_code: '10234957', country: 'ee', employees: 1300, nace_code: '61.10' });
  });

  it('missing optional fields become null or empty', async () => {
    mockResponse({ id: '1', country: 'lt', name: 'UAB X', status: 'inactive' });
    const row = await getCompanyAction.run(
      actionContext({ propsValue: { country: 'lt', registration_code: '1' } }) as never,
    );
    expect(row).toMatchObject({ revenue_eur: null, vat_codes: '', websites: '', url: null });
  });
});
