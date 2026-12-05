import { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiGet, CHAVE_TOKEN } from '../data/api';

const AuthContext = createContext();


export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erroRestauracao, setErroRestauracao] = useState('');

  // Ao iniciar o app: restaura a sessão salva (se houver)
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

  const entrar = async ({ accessToken, usuario: dados }) => {
    await AsyncStorage.setItem(CHAVE_TOKEN, accessToken);
    setErroRestauracao('');
    setUsuario(dados);
  };

  const sair = async () => {
    setUsuario(null);
    await AsyncStorage.removeItem(CHAVE_TOKEN);
  };
  return (
    <AuthContext.Provider value={{ usuario, entrar, sair, carregando, erroRestauracao }}>
      {children}
    </AuthContext.Provider>
  );
}

//Exporta o contexto para ser usado em outras telas do aplicativo
export const useAuth = () => useContext(AuthContext);