import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { apiGet } from '../data/api';
import { useAuth } from './AuthContext';

const RestaurantesContext = createContext(null);

function ordenarRestaurantes(lista) {
  return [...lista].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
}

export function RestaurantesProvider({ children }) {
  const { usuario } = useAuth();
  const [restaurantes, setRestaurantes] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const username = usuario?.usuario;

  useEffect(() => {
    let ativo = true;
    if (!username) {
      Promise.resolve().then(() => {
        if (ativo) {
          setRestaurantes([]);
          setCarregando(false);
          setErro('');
        }
      });
      return undefined;
    }

    async function carregarRestaurantes() {
      setCarregando(true);
      try {
        const dados = await apiGet('/restaurantes');
        if (!Array.isArray(dados)) {
          throw new Error('A resposta de restaurantes não é uma lista válida.');
        }

        if (ativo) {
          setRestaurantes(ordenarRestaurantes(dados));
          setErro('');
        }
      } catch (erroCarregamento) {
        if (ativo)         setErro(erroCarregamento.message || 'Falha ao carregar restaurantes.');
        setRestaurantes([]);
      } finally {
        if (ativo) setCarregando(false);
      }
    }

    carregarRestaurantes();
    return () => {
      ativo = false;
    };
  }, [username]);

  const valor = useMemo(() => ({
    restaurantes,
    carregando,
    erro,
    nomeDoRestaurante: (id) => restaurantes.find((item) => item.id === id)?.nome ?? '',
  }), [restaurantes, carregando, erro]);

  return (
    <RestaurantesContext.Provider value={valor}>
      {children}
    </RestaurantesContext.Provider>
  );
}

export function useRestaurantes() {
  const context = useContext(RestaurantesContext);
  if (!context) {
    throw new Error('useRestaurantes deve ser utilizado dentro de RestaurantesProvider.');
  }
  return context;
}