import assert from 'node:assert/strict';
import test from 'node:test';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { ListFichasQueryDto } from '../dist/fichas/dto/list-fichas-query.dto.js';

test('fichas query filters are whitelisted by the global validation options', async () => {
  const query = plainToInstance(ListFichasQueryDto, {
    periodo: 'datas',
    de: '2026-12-01',
    ate: '2026-12-21',
    tipo: 'Marmita',
    restauranteId: 'jaiara',
  });

  const errors = await validate(query, {
    whitelist: true,
    forbidNonWhitelisted: true,
  });

  assert.deepEqual(errors, []);
});

test('fichas query rejects unsupported filter values', async () => {
  const query = plainToInstance(ListFichasQueryDto, { periodo: 'invalido' });

  const errors = await validate(query, {
    whitelist: true,
    forbidNonWhitelisted: true,
  });

  assert.equal(errors.some(({ property }) => property === 'periodo'), true);
});
