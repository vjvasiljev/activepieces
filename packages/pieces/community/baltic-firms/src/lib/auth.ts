import { httpClient, HttpMethod } from '@activepieces/pieces-common';
import { PieceAuth } from '@activepieces/pieces-framework';
import { balticFirmsClient } from './common/client';

export const balticFirmsAuth = PieceAuth.SecretText({
  displayName: 'API Key',
  description: `Baltic Firms covers companies registered in Lithuania, Latvia and Estonia.

To get a free API key (100 requests a month):
1. Open https://www.balticfirms.eu/en/developers and click **Get API Key**.
2. Enter your e-mail, accept the Terms and open the link in the e-mail you receive.
3. Copy the key shown on that page (it is shown only once) and paste it here.

Your keys, usage and paid plans are in your account at https://www.balticfirms.eu/my/`,
  required: true,
  validate: async ({ auth }) => {
    try {
      await httpClient.sendRequest({
        method: HttpMethod.GET,
        url: `${balticFirmsClient.BASE_URL}/auth/usage`,
        headers: { 'X-API-Key': auth },
      });
      return { valid: true };
    } catch {
      return {
        valid: false,
        error: 'Invalid API key. Copy the key again from https://www.balticfirms.eu/my/',
      };
    }
  },
});
