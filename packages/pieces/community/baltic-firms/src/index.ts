import { createCustomApiCallAction } from '@activepieces/pieces-common';
import { createPiece, PieceCategory } from '@activepieces/pieces-framework';
import { getCompanyAction } from './lib/actions/get-company';
import { searchCompaniesAction } from './lib/actions/search-companies';
import { balticFirmsAuth } from './lib/auth';
import { balticFirmsClient } from './lib/common/client';

export const balticFirms = createPiece({
  displayName: 'Baltic Firms',
  description: 'Company data from the official registers of Lithuania, Latvia and Estonia.',
  auth: balticFirmsAuth,
  minimumSupportedRelease: '0.36.1',
  logoUrl: 'https://cdn.activepieces.com/pieces/baltic-firms.png',
  categories: [PieceCategory.BUSINESS_INTELLIGENCE, PieceCategory.SALES_AND_CRM],
  authors: ['vjvasiljev'],
  actions: [
    searchCompaniesAction,
    getCompanyAction,
    createCustomApiCallAction({
      auth: balticFirmsAuth,
      baseUrl: () => balticFirmsClient.BASE_URL,
      authMapping: async (auth) => ({
        'X-API-Key': auth.secret_text,
      }),
    }),
  ],
  triggers: [],
});
