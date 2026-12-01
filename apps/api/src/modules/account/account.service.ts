import type { CurrentUser, ProfileDto, ProfileInput } from '@mia/shared';
import { BusinessRuleError, NotFoundError, ValidationError } from '../../shared/errors.js';
import type { Clock, FileStorage, PasswordHasher, TokenService } from '../../shared/ports.js';
import type { UserRepository } from '../auth/auth.repositories.js';
import type { AccountExport, AccountRepository } from './account.repositories.js';

const WRONG_PASSWORD = 'Mot de passe incorrect.';

/**
 * « Mon compte » : profil, mot de passe, export des données et suppression du compte.
 * Les opérations sensibles redemandent le mot de passe, même avec une session ouverte.
 */
export class AccountService {
  constructor(
    private readonly deps: {
      accounts: AccountRepository;
      users: Pick<UserRepository, 'findById' | 'updatePasswordHash'>;
      hasher: PasswordHasher;
      tokenService: Pick<TokenService, 'fingerprint'>;
      files: FileStorage;
      clock: Clock;
    },
  ) {}

  async profile(viewer: CurrentUser): Promise<ProfileDto> {
    const profile = await this.deps.accounts.profile(viewer.id);
    if (!profile) throw new NotFoundError('Compte introuvable.');
    return profile;
  }

  async updateProfile(viewer: CurrentUser, input: ProfileInput): Promise<ProfileDto> {
    await this.deps.accounts.updateProfile(viewer.id, {
      name: input.name,
      educationLevel: input.educationLevel ?? null,
      goal: input.goal ?? null,
    });
    return this.profile(viewer);
  }

  /** Change le mot de passe et ferme les autres sessions ; celle en cours reste ouverte. */
  async changePassword(
    viewer: CurrentUser,
    sessionToken: string,
    currentPassword: string,
    newPassword: string,
  ): Promise<void> {
    await this.checkPassword(viewer.id, currentPassword, 'currentPassword');
    await this.deps.users.updatePasswordHash(viewer.id, await this.deps.hasher.hash(newPassword));
    await this.deps.accounts.deleteOtherSessions(
      viewer.id,
      this.deps.tokenService.fingerprint(sessionToken),
    );
  }

  async export(viewer: CurrentUser): Promise<AccountExport> {
    return {
      exportedAt: this.deps.clock.now().toISOString(),
      ...(await this.deps.accounts.export(viewer.id)),
    };
  }

  /**
   * Supprime le compte et tout ce qui lui appartient (tentatives, dépôts, rapports, fiches,
   * signalements). Les corrections et actions d'administration qu'il a faites restent, sans auteur.
   */
  async delete(viewer: CurrentUser, password: string): Promise<void> {
    await this.checkPassword(viewer.id, password, 'password');
    if (
      viewer.roles.includes('ADMIN') &&
      (await this.deps.accounts.countOtherActiveAdmins(viewer.id)) === 0
    ) {
      throw new BusinessRuleError(
        'Vous êtes le seul administrateur : donnez ce rôle à un autre compte avant de supprimer le vôtre.',
      );
    }
    const keys = await this.deps.accounts.fileKeys(viewer.id);
    await this.deps.accounts.delete(viewer.id);
    for (const key of keys) await this.deps.files.delete(key);
  }

  private async checkPassword(userId: string, password: string, field: string): Promise<void> {
    const user = await this.deps.users.findById(userId);
    if (!user) throw new NotFoundError('Compte introuvable.');
    if (!(await this.deps.hasher.verify(user.passwordHash, password))) {
      throw new ValidationError(WRONG_PASSWORD, { fields: { [field]: WRONG_PASSWORD } });
    }
  }
}
