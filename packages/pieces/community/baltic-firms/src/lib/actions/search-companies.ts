import { createAction, Property } from '@activepieces/pieces-framework';
import { balticFirmsAuth } from '../auth';
import { BalticFirmsCompanyList, balticFirmsClient } from '../common/client';
import { balticFirmsProps } from '../common/props';

export const searchCompaniesAction = createAction({
  auth: balticFirmsAuth,
  name: 'search_companies',
  classification: 'SEARCH',
  displayName: 'Search Companies',
  description: 'Find companies in Lithuania, Latvia and Estonia by name, registration code or VAT code.',
  audience: 'both',
  aiMetadata: {
    description:
      'Search the official company registers of Lithuania, Latvia and Estonia by company name, registration code or VAT code. Use to find a Baltic company and its registration code before fetching its full record. Returns up to 50 matching companies with status, address, industry, employees and latest revenue. Read-only.',
    idempotent: true,
  },
  props: {
    query: Property.ShortText({
      displayName: 'Search Text',
      description: 'Company name, registration code or VAT code, e.g. "Telia" or "EE100070008".',
      required: true,
    }),
    country: balticFirmsProps.country(false),
    status: Property.StaticDropdown({
      displayName: 'Status',
      description: 'Search text covers every status by default. Pick one to narrow the results.',
      required: false,
      options: {
        disabled: false,
        options: [
          { label: 'Active only', value: 'active' },
          { label: 'Closed only (liquidated, bankrupt, deregistered...)', value: 'inactive' },
          { label: 'All', value: 'all' },
        ],
      },
    }),
    limit: Property.Number({
      displayName: 'Max Results',
      description: 'How many companies to return, 1 to 50.',
      required: false,
      defaultValue: 10,
    }),
  },
  async run(context) {
    const { query, country, status, limit } = context.propsValue;
    const size = Math.min(Math.max(Math.trunc(limit ?? 10), 1), 50);
    const params: Record<string, string> = { q: query.trim(), limit: String(size) };
    if (country) {
      params['country'] = country;
    }
    if (status) {
      params['status'] = status;
    }
    const result = await balticFirmsClient.get<BalticFirmsCompanyList>({
      apiKey: context.auth.secret_text,
      path: '/companies',
      query: params,
    });
    return result.data.map(balticFirmsClient.flattenCompany);
  },
});
