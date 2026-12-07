import { apiGet } from './api';

// Arquivo central dos pedidos de convênio: usado pela tela da empresa, pela do admin e pelas listas.

// Situações possíveis de um pedido
export const STATUS = {
  PENDENTE: 'pendente', // a empresa pediu, o admin ainda não decidiu
  APROVADO: 'aprovado', // o admin aprovou: o fiscal do restaurante passa a ver
  RECUSADO: 'recusado', // o admin recusou
};

// Textos e cores usados nas telas; Padronizar com o style.js no futuro
export const rotuloStatus = {
  [STATUS.PENDENTE]: 'Aguardando aprovação',
  [STATUS.APROVADO]: 'Aprovado',
  [STATUS.RECUSADO]: 'Recusado',
};

export const corStatus = {
  [STATUS.PENDENTE]: '#ED8F00',
  [STATUS.APROVADO]: '#2E7D32',
  [STATUS.RECUSADO]: '#C62828',
};

// Devolve o status do pedido. 
export function statusDoPedido(pedido) {
  return Object.values(STATUS).includes(pedido?.status) ? pedido.status : STATUS.PENDENTE;
}

// Data de hoje no formato dd/mm/aaaa, no fuso de Brasília
export function dataHoje() {
  return new Date().toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' });
}

// Reads shared requests from the NestJS API.
export async function lerConvenios() {
  const lista = await apiGet('/convenio-registros');

  if (!Array.isArray(lista)) {
    throw new Error('A resposta de pedidos de convênio não é uma lista válida.');
  }

  return lista;
}