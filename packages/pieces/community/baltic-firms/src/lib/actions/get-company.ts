import { createAction, Property } from '@activepieces/pieces-framework';
import { balticFirmsAuth } from '../auth';
import { BalticFirmsCompany, balticFirmsClient } from '../common/client';
import { balticFirmsProps } from '../common/props';

export const getCompanyAction = createAction({
  auth: balticFirmsAuth,
  name: 'get_company',
  classification: 'READ',
  displayName: 'Get Company',
  description: 'Get the register record of one company by its country and registration code.',
  audience: 'both',
  aiMetadata: {
    description:
      'Get one Lithuanian, Latvian or Estonian company by country (lt, lv or ee) and registration code: name, status, legal form, address, VAT codes, industry, employees, latest revenue and profit, share capital and a link to its Baltic Firms page. Use after Search Companies when you know the code. Read-only.',
    idempotent: true,
  },
  props: {
    country: balticFirmsProps.country(true),
    registration_code: Property.ShortText({
      displayName: 'Registration Code',
      description: 'The company code from the register, e.g. 10234957 for an Estonian company. Use Search Companies to find it.',
      required: true,
    }),
  },
  async run(context) {
    const { country, registration_code } = context.propsValue;
    const code = registration_code.trim();
    const company = await balticFirmsClient.get<BalticFirmsCompany>({
      apiKey: context.auth.secret_text,
      path: `/companies/${encodeURIComponent(country as string)}/${encodeURIComponent(code)}`,
    });
    return balticFirmsClient.flattenCompany(company);
  },
});
