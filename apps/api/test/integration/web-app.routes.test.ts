import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import request from 'supertest';
import { afterAll, describe, expect, it } from 'vitest';
import { createTestContext } from './helpers.js';

// Interface construite factice : index.html et un fichier de /assets.
const dist = mkdtempSync(join(tmpdir(), 'mia-web-'));
mkdirSync(join(dist, 'assets'));
writeFileSync(join(dist, 'index.html'), '<!doctype html><title>Master IA</title>');
writeFileSync(join(dist, 'assets', 'app-abc123.js'), 'console.log(1);');
writeFileSync(join(dist, 'favicon.svg'), '<svg/>');

const ctx = createTestContext({ WEB_DIST_DIR: dist });

afterAll(async () => {
  await ctx.connection.close();
});

describe('Interface servie par l’API (déploiement sur une seule origine)', () => {
  it('sert index.html pour les pages du routeur React', async () => {
    for (const path of ['/', '/tableau-de-bord', '/semaines/1/quiz']) {
      const res = await request(ctx.app).get(path).set('Accept', 'text/html').expect(200);
      expect(res.text).toContain('<title>Master IA</title>');
      expect(res.headers['cache-control']).toBe('no-cache');
    }
  });

  it('sert les fichiers construits, avec un cache long pour /assets', async () => {
    const asset = await request(ctx.app).get('/assets/app-abc123.js').expect(200);
    expect(asset.headers['cache-control']).toContain('immutable');
    await request(ctx.app).get('/favicon.svg').expect(200);
    await request(ctx.app).get('/assets/absent.js').expect(404);
  });

  it('laisse l’API répondre en JSON, y compris pour une route inconnue', async () => {
    await request(ctx.app).get('/api/v1/health').expect(200, { status: 'ok' });
    const res = await request(ctx.app)
      .get('/api/v1/inconnue')
      .set('Accept', 'text/html')
      .expect(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });
});
