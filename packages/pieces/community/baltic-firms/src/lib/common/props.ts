import { Property } from '@activepieces/pieces-framework';

const countryOptions = [
  { label: 'Lithuania', value: 'lt' },
  { label: 'Latvia', value: 'lv' },
  { label: 'Estonia', value: 'ee' },
];

export const balticFirmsProps = {
  country: (required: boolean) =>
    Property.StaticDropdown({
      displayName: 'Country',
      description: required
        ? 'Country where the company is registered.'
        : 'Search one country only. Leave empty to search Lithuania, Latvia and Estonia together.',
      required,
      options: { disabled: false, options: countryOptions },
    }),
};
