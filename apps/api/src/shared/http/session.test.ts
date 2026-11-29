import type { CurrentUser } from '@mia/shared';
import type { NextFunction, Request, Response } from 'express';
import { describe, expect, it, vi } from 'vitest';
import { ForbiddenError, UnauthenticatedError } from '../errors.js';
import { requireAuth, requireRole } from './session.js';

const learner: CurrentUser = {
  id: 'u1',
  name: 'Awa',
  email: 'awa@example.sn',
  roles: ['LEARNER'],
  emailVerified: true,
};

function run(handler: ReturnType<typeof requireRole>, user?: CurrentUser) {
  const res = { locals: { user } } as unknown as Response;
  const next = vi.fn() as unknown as NextFunction;
  handler({} as Request, res, next);
  return next;
}

describe('requireAuth', () => {
  it('laisse passer un utilisateur connecté', () => {
    expect(run(requireAuth, learner)).toHaveBeenCalledOnce();
  });

  it('refuse une requête sans session', () => {
    expect(() => run(requireAuth)).toThrow(UnauthenticatedError);
  });
});

describe('requireRole', () => {
  it('laisse passer un utilisateur qui a l’un des rôles demandés', () => {
    expect(run(requireRole('ADMIN', 'LEARNER'), learner)).toHaveBeenCalledOnce();
  });

  it('refuse un rôle insuffisant (403)', () => {
    expect(() => run(requireRole('ADMIN'), learner)).toThrow(ForbiddenError);
  });

  it('refuse une requête sans session (401)', () => {
    expect(() => run(requireRole('ADMIN'))).toThrow(UnauthenticatedError);
  });
});
