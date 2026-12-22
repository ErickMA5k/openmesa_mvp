import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { FichasService } from '../dist/fichas/fichas.service.js';
import { Ficha } from '../dist/fichas/entities/ficha.entity.js';
import { FichaEmissao } from '../dist/fichas/entities/ficha-emissao.entity.js';
import { FichaValeQr } from '../dist/fichas/entities/ficha-vale-qr.entity.js';
import { Restaurante } from '../dist/restaurantes/entities/restaurante.entity.js';

function fixtures({ previousUnits = 0, initialVale } = {}) {
  const state = {
    emissions: [],
    fichas: new Map(),
    vales: new Map(),
    restauranteLock: null,
  };
  if (initialVale) state.vales.set(initialVale.tokenHash, initialVale);

  const repositories = new Map();
  repositories.set(Restaurante, {
    createQueryBuilder() {
      const builder = {
        setLock: (mode) => {
          state.restauranteLock = { mode };
          return builder;
        },
        where: (condition, parameters) => {
          state.restauranteLock.condition = condition;
          state.restauranteLock.parameters = parameters;
          return builder;
        },
        getOne: async () => ({ id: 'jaiara', nome: 'Jaiara' }),
      };
      return builder;
    },
  });
  repositories.set(FichaEmissao, {
    create: (value) => value,
    save: async (value) => {
      state.emissions.push(value);
      return value;
    },
    createQueryBuilder() {
      const builder = {
        select() { return builder; },
        where() { return builder; },
        andWhere() { return builder; },
        getRawOne: async () => ({
          TOTAL: previousUnits + state.emissions.reduce(
            (sum, emission) => sum + emission.quantidade,
            0,
          ),
        }),
      };
      return builder;
    },
  });
  repositories.set(FichaValeQr, {
    create: (value) => value,
    save: async (values) => {
      for (const value of Array.isArray(values) ? values : [values]) {
        state.vales.set(value.tokenHash, value);
      }
      return values;
    },
    createQueryBuilder() {
      let tokenHash;
      const builder = {
        setLock() { return builder; },
        where(_condition, parameters) {
          tokenHash = parameters?.tokenHash;
          return builder;
        },
        getOne: async () => state.vales.get(tokenHash) ?? null,
      };
      return builder;
    },
  });
  repositories.set(Ficha, {
    create: (value) => value,
    save: async (value) => {
      state.fichas.set(value.id, value);
      return value;
    },
    findOne: async ({ where }) => state.fichas.get(where.id) ?? null,
  });

  const dataSource = {
    transaction: (operation) => operation({
      getRepository: (entity) => repositories.get(entity),
    }),
  };
  return { service: new FichasService(null, dataSource), state };
}

const caixa = { usuario: 'caixa1', perfil: 'caixa', restauranteId: 'jaiara' };
const fiscal = { usuario: 'fiscal1', perfil: 'fiscal', restauranteId: 'jaiara' };

test('emission stores only token hashes and reserves the shared daily quota', async () => {
  const { service, state } = fixtures({ previousUnits: 1498 });
  const result = await service.emitirValesQr(
    { tipo: 'Marmita', quantidade: 2 },
    caixa,
  );

  assert.equal(result.vales.length, 2);
  assert.equal(state.emissions[0].quantidade, 2);
  assert.equal(state.emissions[0].origem, 'QR');
  assert.deepEqual(state.restauranteLock, {
    mode: 'pessimistic_write',
    condition: 'restaurante.id = :restauranteId',
    parameters: { restauranteId: 'jaiara' },
  });
  for (const token of result.vales) {
    assert.equal(
      state.vales.has(createHash('sha256').update(token).digest('hex')),
      true,
    );
    assert.notEqual(state.vales.get(createHash('sha256').update(token).digest('hex')).tokenHash, token);
  }
});

test('daily cap rejects an issuance that would exceed the restaurant limit', async () => {
  const { service, state } = fixtures({ previousUnits: 1499 });
  await assert.rejects(
    service.emitirValesQr({ tipo: 'Refeição', quantidade: 2 }, caixa),
    /Limite diário atingido/,
  );
  assert.equal(state.emissions.length, 0);
  assert.equal(state.vales.size, 0);
});

test('manual registration uses server price and reserves the same quota', async () => {
  const { service, state } = fixtures();
  const result = await service.create(
    { tipo: 'Marmita', quantidade: 3, local: 'Balcão' },
    fiscal,
  );
  assert.equal(result.valor, 2);
  assert.equal(result.quantidade, 3);
  assert.equal(state.emissions[0].origem, 'MANUAL');
  assert.equal(state.emissions[0].quantidade, 3);
});

test('a QR voucher creates one ficha and cannot be redeemed twice', async () => {
  const token = `om1_${'a'.repeat(43)}`;
  const tokenHash = createHash('sha256').update(token).digest('hex');
  const { service, state } = fixtures({
    initialVale: {
      id: 'vale-1',
      tokenHash,
      restauranteId: 'jaiara',
      tipo: 'Refeição',
      valor: 2,
      expiraEm: new Date(Date.now() + 24 * 60 * 60 * 1000),
      resgatadoEm: null,
      resgatadoPor: null,
      fichaId: null,
    },
  });

  const result = await service.resgatarValeQr({ token }, fiscal);
  assert.equal(result.quantidade, 1);
  assert.equal(result.tipo, 'Refeição');
  assert.ok(state.vales.get(tokenHash).fichaId);
  await assert.rejects(
    service.resgatarValeQr({ token }, fiscal),
    /já foi utilizado/,
  );
  assert.equal(state.fichas.size, 1);
});
