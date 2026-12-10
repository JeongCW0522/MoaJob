import type { Provider } from '../../generated/prisma/enums.js';

export type SocialProfile = {
  provider: Provider;
  providerId: string;
  name: string;
  email: string;
};
