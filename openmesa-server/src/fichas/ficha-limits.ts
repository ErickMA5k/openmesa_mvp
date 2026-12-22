//Determina limites para cada restaurante. Valores atuais são meramente exemplos. Checar com a secretaria o valor determinado para cada restaurante depois
export const FICHA_LIMITS = Object.freeze({
  'jaiara': Object.freeze({ dailyLimit: 1500, unitValue: 2 }),
  'bairro-de-lourdes': Object.freeze({ dailyLimit: 700, unitValue: 2 }),
  'morumbi': Object.freeze({ dailyLimit: 700, unitValue: 2 }),
  'flor-do-cerrado': Object.freeze({ dailyLimit: 700, unitValue: 2 }),
});

// Determina quantos QR Codes podem ser gerados em uma única vez
export const MAX_QR_BATCH_SIZE = 100;
