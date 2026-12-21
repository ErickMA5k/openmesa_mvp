import { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiGet, CHAVE_TOKEN } from '../data/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erroRestauracao, setErroRestauracao] = useState('');

  useEffect(() => {
    let ativo = true;

    async function restaurarSessao() {
      try {
        const token = await AsyncStorage.getItem(CHAVE_TOKEN);
        if (token) {
          const usuarioRestaurado = await apiGet('/auth/me');
          if (ativo) setUsuario(usuarioRestaurado);
        }
      } catch (erro) {
        if (erro.status === 401) {
          await AsyncStorage.removeItem(CHAVE_TOKEN);
        }
        if (ativo) {
          setErroRestauracao(
            erro.message || 'Não foi possível validar a sessão com o servidor.',
          );
        }
      } finally {
        if (ativo) setCarregando(false);
      }
    }

    restaurarSessao();
    return () => {
      ativo = false;
    };
  }, []);

  async function entrar({ accessToken, usuario: dados }) {
    await AsyncStorage.setItem(CHAVE_TOKEN, accessToken);
    setErroRestauracao('');
    setUsuario(dados);
  }

  async function sair() {
    setUsuario(null);
    await AsyncStorage.removeItem(CHAVE_TOKEN);
  }

  return (
    <AuthContext.Provider
      value={{ usuario, entrar, sair, carregando, erroRestauracao }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser utilizado dentro de AuthProvider.');
  }
  return context;
}
