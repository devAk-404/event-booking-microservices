import type { User } from '../types';

export interface SessionState {
  user: User | null;
  token: string | null;
}
