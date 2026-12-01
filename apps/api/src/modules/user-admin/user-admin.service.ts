import {
  GRANTABLE_ROLES,
  type AdminStatsDto,
  type CurrentUser,
  type GrantableRole,
  type UserAccessInput,
} from '@mia/shared';
import { BusinessRuleError, NotFoundError } from '../../shared/errors.js';
import type { Clock } from '../../shared/ports.js';
import type { AuditLog } from '../audit/audit.js';
import type { StatsRepository, UserAccessRepository } from './user-admin.repositories.js';

/**
 * Rôles et statut des comptes (ADM-04). Un administrateur ne peut ni se retirer ce rôle ni se
 * désactiver lui-même, et il reste toujours au moins un administrateur actif.
 */
export class UserAdminService {
  constructor(
    private readonly users: UserAccessRepository,
    private readonly stats: StatsRepository,
    private readonly audit: AuditLog,
    private readonly clock: Clock,
  ) {}

  overview(): Promise<AdminStatsDto> {
    return this.stats.stats(this.clock.now());
  }

  async updateAccess(admin: CurrentUser, userId: string, input: UserAccessInput): Promise<void> {
    const user = await this.users.find(userId);
    if (!user) throw new NotFoundError('Compte introuvable.');
    const self = user.id === admin.id;
    const wasAdmin = user.roles.includes('ADMIN') && user.status === 'ACTIVE';
    const losesAdmin =
      (input.roles !== undefined && !input.roles.includes('ADMIN')) || input.status === 'DISABLED';

    if (self && losesAdmin) {
      throw new BusinessRuleError(
        'Vous ne pouvez pas vous retirer le rôle administrateur ni désactiver votre propre compte.',
      );
    }
    if (input.status === 'ACTIVE' && user.status === 'PENDING_VERIFICATION') {
      throw new BusinessRuleError('Ce compte attend la confirmation de son adresse e-mail.');
    }
    if (wasAdmin && losesAdmin && (await this.users.countOtherActiveAdmins(userId)) === 0) {
      throw new BusinessRuleError('Il doit rester au moins un administrateur actif.');
    }

    const before = { roles: user.roles, status: user.status };
    if (input.roles !== undefined) {
      const roles = GRANTABLE_ROLES.filter((r): r is GrantableRole => input.roles!.includes(r));
      await this.users.setGrantedRoles(userId, roles);
    }
    if (input.status !== undefined && input.status !== user.status) {
      await this.users.setStatus(userId, input.status);
      // Un compte désactivé perd ses sessions tout de suite.
      if (input.status === 'DISABLED') await this.users.closeSessions(userId);
    }
    await this.audit.record({
      actorId: admin.id,
      action: 'USER_ACCESS_UPDATED',
      entityType: 'user',
      entityId: userId,
      details: { name: user.name, before, after: input },
    });
  }
}
