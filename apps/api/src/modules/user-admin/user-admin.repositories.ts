import type { AdminStatsDto, GrantableRole, Role } from '@mia/shared';

export interface UserAccess {
  id: string;
  name: string;
  roles: Role[];
  status: 'PENDING_VERIFICATION' | 'ACTIVE' | 'DISABLED';
}

export interface UserAccessRepository {
  find(userId: string): Promise<UserAccess | null>;
  /** Administrateurs actifs autres que ce compte. */
  countOtherActiveAdmins(userId: string): Promise<number>;
  /** Remplace les rôles attribuables ; le rôle apprenant reste. */
  setGrantedRoles(userId: string, roles: GrantableRole[]): Promise<void>;
  setStatus(userId: string, status: 'ACTIVE' | 'DISABLED'): Promise<void>;
  closeSessions(userId: string): Promise<void>;
}

export interface StatsRepository {
  stats(now: Date): Promise<AdminStatsDto>;
}
