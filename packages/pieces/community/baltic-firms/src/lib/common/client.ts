import { httpClient, HttpMethod, QueryParams } from '@activepieces/pieces-common';

const BASE_URL = 'https://www.balticfirms.eu/api/v1';

async function get<T>({ apiKey, path, query }: { apiKey: string; path: string; query?: QueryParams }): Promise<T> {
  const response = await httpClient.sendRequest<T>({
    method: HttpMethod.GET,
    url: `${BASE_URL}${path}`,
    headers: { 'X-API-Key': apiKey, Accept: 'application/json' },
    queryParams: query,
  });
  return response.body;
}

function flattenCompany(company: BalticFirmsCompany): FlatCompany {
  const financials = company.financials ?? {};
  return {
    registration_code: company.id,
    country: company.country,
    name: company.name,
    status: company.status,
    status_code: company.status_code ?? null,
    legal_form: company.legal_form_label ?? company.legal_form ?? null,
    founded: company.founded ?? null,
    inactive_date: company.inactive_date ?? null,
    address: company.address ?? null,
    city: company.city ?? null,
    region: company.region ?? null,
    postal_code: company.postal_code ?? null,
    vat_codes: (company.vat_codes ?? []).join(', '),
    lei: company.lei ?? null,
    industry: company.industry ?? null,
    nace_code: company.primary_nace ?? null,
    employees: company.employees ?? null,
    employees_period: company.employees_period ?? null,
    revenue_eur: financials.revenue ?? null,
    profit_eur: financials.profit ?? null,
    financial_year: financials.year ?? null,
    share_capital_eur: company.share_capital?.amount_eur ?? null,
    websites: (company.contacts?.websites ?? []).join(', '),
    data_changed_on: company.data_changed_on ?? null,
    url: company.url ?? null,
  };
}

export const balticFirmsClient = {
  BASE_URL,
  get,
  flattenCompany,
};

export type BalticFirmsCompany = {
  id: string;
  country: string;
  name: string;
  status: string;
  status_code?: string | null;
  legal_form?: string | null;
  legal_form_label?: string | null;
  founded?: string | null;
  inactive_date?: string | null;
  address?: string | null;
  city?: string | null;
  region?: string | null;
  postal_code?: string | null;
  vat_codes?: string[];
  lei?: string | null;
  industry?: string | null;
  primary_nace?: string | null;
  employees?: number | null;
  employees_period?: string | null;
  financials?: { revenue?: number | null; profit?: number | null; year?: string | null } | null;
  share_capital?: { amount_eur?: number | null } | null;
  contacts?: { websites?: string[] } | null;
  data_changed_on?: string | null;
  url?: string | null;
};

export type BalticFirmsCompanyList = {
  count: number;
  total_count: number;
  next_cursor?: string | null;
  data: BalticFirmsCompany[];
};

export type FlatCompany = {
  registration_code: string;
  country: string;
  name: string;
  status: string;
  status_code: string | null;
  legal_form: string | null;
  founded: string | null;
  inactive_date: string | null;
  address: string | null;
  city: string | null;
  region: string | null;
  postal_code: string | null;
  vat_codes: string;
  lei: string | null;
  industry: string | null;
  nace_code: string | null;
  employees: number | null;
  employees_period: string | null;
  revenue_eur: number | null;
  profit_eur: number | null;
  financial_year: string | null;
  share_capital_eur: number | null;
  websites: string;
  data_changed_on: string | null;
  url: string | null;
};
