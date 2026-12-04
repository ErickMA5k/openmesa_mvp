// Fallback local usado enquanto a API não responde.
export const restaurantesIniciais = [
  { id: 'jaiara', nome: 'Restaurante Popular Jaiara' },
  { id: 'morumbi', nome: 'Restaurante Popular Morumbi' },
  { id: 'bairro-de-lourdes', nome: 'Restaurante Popular Bairro de Lourdes' },
  { id: 'flor-do-cerrado', nome: 'Restaurante Popular Flor do Cerrado' },
].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));