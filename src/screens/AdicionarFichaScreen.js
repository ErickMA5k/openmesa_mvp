import { useEffect, useState } from 'react';
 
import {
  // eslint-disable-next-line no-unused-vars
  View,
  Text,
  // eslint-disable-next-line no-unused-vars
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import PopupFichas from '../components/popupFichas';
// eslint-disable-next-line no-unused-vars
import { useFichas, TIPOS, valorFicha } from '../context/FichasContext';
import { useAuth } from '../context/AuthContext';
import { podeFazer } from '../data/permissoes';
import { useRestaurantes } from '../context/RestaurantesContext';


 
export default function AdicionarFichaScreen({ navigation }) {
  const { adicionarFicha, carregando, erroCarregamento } = useFichas();
    // Restaurante em que a pessoa logada trabalha (vem do cadastro dela)
  const { usuario } = useAuth();
  const { nomeDoRestaurante } = useRestaurantes();
  const nomeRestaurante = nomeDoRestaurante(usuario?.restaurante);
  // Inativo no momento, pode ser reutilizado caso necessário
  // eslint-disable-next-line no-unused-vars
  const podeCadastroDetalhado = podeFazer(usuario, 'cadastroDetalhado');
  const [tipo, setTipo] = useState('');
  const [quantidade, setQuantidade] = useState('');
  // eslint-disable-next-line no-unused-vars
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState(false);
  const [salvando, setSalvando] = useState(false);
 
  const quantidadeNumero = Number(quantidade) || 0;
    // O valor da ficha é fixo (vem do contexto); aqui só preparamos o texto "2,00" para mostrar
  // eslint-disable-next-line no-unused-vars
  const valorTexto = valorFicha.toFixed(2).replace('.', ',');
  // eslint-disable-next-line no-unused-vars
  const total = quantidadeNumero * valorFicha;
 
  // A mensagem de sucesso some sozinha depois de alguns segundos
  useEffect(() => {
    if (!sucesso) return;
    const temporizador = setTimeout(() => setSucesso(false), 3000);
    return () => clearTimeout(temporizador);
  }, [sucesso]);
 
  // Atualiza um campo e apaga o aviso de erro anterior
  // eslint-disable-next-line no-unused-vars
  function aoDigitar(atualizarCampo) {
    return (texto) => {
      atualizarCampo(texto);
      setErro('');
    };
  }
 
  // eslint-disable-next-line no-unused-vars
  function selecionarTipo(novoTipo) {
    setTipo(novoTipo);
    setErro('');
  }
 
  // eslint-disable-next-line no-unused-vars
  const salvarFicha = async () => {
    setSucesso(false);

  

    if (!tipo) {
      setErro('Selecione o tipo da ficha.');
      return;
    }
 
    if (!Number.isInteger(quantidadeNumero) || quantidadeNumero <= 0) {
      setErro('A quantidade deve ser um número inteiro maior que zero.');
      return;
    }
 
    setErro('');
    setSalvando(true);
 
    try {
      await adicionarFicha({
        tipo,
        local: nomeRestaurante, // nome do restaurante do cadastro, em vez de texto digitado
        quantidade: quantidadeNumero,
      });
 
      // Limpa o formulário para o próximo cadastro e avisa que deu certo
      setTipo('');
      setQuantidade('');
      setSucesso(true);
    } catch (error) {
      console.log('Erro ao salvar ficha:', error);
      setErro(error.message || 'Não foi possível salvar a ficha.');
    } finally {
      setSalvando(false);
    }
  };
 
  // eslint-disable-next-line no-unused-vars
  const botaoDesabilitado = salvando || carregando;
 
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.titulo}>Adicionar Ficha</Text>
 
      {erroCarregamento !== '' && (
        <Text style={styles.mensagemErro}>{erroCarregamento}</Text>
      )}
 
      <Text style={styles.label}>Cadastro rápido</Text>
 
      <PopupFichas />
 
    
 
      <TouchableOpacity
        style={styles.botaoCancelar}
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.textoCancelar}>Voltar</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
 
//Cores e design para cada componente da tela
//Não esquecer de atualizar para utilizar o padrão do index.jx
const styles = StyleSheet.create({
  opcoesTipo: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
  },
 
  opcaoTipo: {
    flex: 1,
    height: 50,
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
 
  opcaoSelecionada: {
    backgroundColor: '#147DBA',
    borderColor: '#147DBA',
  },
 
  textoOpcao: {
    fontSize: 16,
    fontWeight: '600',
    color: '#147DBA',
  },
 
  textoSelecionado: {
    color: '#FFFFFF',
  },
 
  container: {
    flexGrow: 1,
    padding: 24,
    backgroundColor: '#FFFFFF',
  },
 
  titulo: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 30,
  },
 
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    marginTop: 12,
  },
 
  input: {
    height: 50,
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 8,
    paddingHorizontal: 15,
    fontSize: 16,
  },
 
  totalContainer: {
    marginTop: 25,
    padding: 20,
    backgroundColor: '#F5F5F5',
    borderRadius: 10,
  },
 
  totalLabel: {
    fontSize: 16,
    color: '#666666',
  },
 
  total: {
    fontSize: 28,
    fontWeight: 'bold',
    marginTop: 5,
  },
 
  mensagemErro: {
    color: '#B3261E',
    fontSize: 15,
    fontWeight: '600',
    marginTop: 15,
  },
 
  mensagemSucesso: {
    color: '#1F5F4A',
    fontSize: 15,
    fontWeight: '600',
    marginTop: 15,
  },
 
  botaoSalvar: {
    height: 52,
    backgroundColor: '#147DBA',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 25,
  },
 
  botaoDesabilitado: {
    opacity: 0.6,
  },
 
  textoBotao: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: 'bold',
  },
 
  botaoCancelar: {
    height: 52,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
  },
 
  textoCancelar: {
    color: '#147DBA',
    fontSize: 16,
    fontWeight: '600',
  },
});
