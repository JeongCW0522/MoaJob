import type { Provider } from '../generated/prisma/enums.js';

export interface SocialProfile {
  provider: Provider;
  providerId: string;
  name: string;
  email: string;
}
