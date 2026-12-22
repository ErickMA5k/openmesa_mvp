import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { useAuth } from './AuthContext';
import { podeFazer } from '../data/permissoes';
import { apiDelete, apiGet, apiPost } from '../data/api';

// Contexto para gerenciar fichas
const FichasContext = createContext(null);

// Valor de 2 reais para cada ficha.
// IMPORTANTE: cada ficha guarda o valor da época em que foi registrada (campo "valor").
// Alterar esta constante só afeta as fichas NOVAS;
export const valorFicha = 2;

// Fuso usado em todas as datas. Fixar o fuso evita que o dia "vire" errado
// (por exemplo, depois das 21h) ou que dependa da configuração do aparelho.
const FUSO = 'America/Sao_Paulo';

// Tipos de ficha do cadastro rápido
// ATUALIZAÇÃO: Determinada o tipo "Convênio" que será utilizado nas futuras instâncias onde ocorrem "doações" de refeições pelo restaurante
  export const TIPOS = {
  MARMITA: 'Marmita',
  REFEICAO: 'Refeição',
  CONVENIO: 'Convênio',
};

// Converte a data para o formato dia/mês/ano (ex.: 07/10/2026), que é o formato lido
// pelas telas de Histórico e Calendário. Aceita um Date, um texto dia/mês/ano ou um
// texto ano-mês-dia (formato usado por APIs de calendário). Textos são só reorganizados,
// sem passar por Date, para o fuso não mudar o dia.
function formatarData(data = new Date()) {
  if (typeof data === 'string') {
    const iso = data.match(/^(\d{4})-(\d{2})-(\d{2})/);
    return iso ? `${iso[3]}/${iso[2]}/${iso[1]}` : data;
  }

  const dataConvertida = data instanceof Date ? data : new Date(data);

  if (Number.isNaN(dataConvertida.getTime())) {
    return formatarData(new Date());
  }

  return dataConvertida.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: FUSO,
  });
}

// Data de hoje no horário de Brasília (NÃO usa o fuso do aparelho)
function dataHoje() {
  return formatarData(new Date());
}

// Arredonda para 2 casas, evitando erros como 0.1 * 3 = 0.30000000000000004
function arredondar(numero) {
  return Math.round(numero * 100) / 100;
}

// Prepara a lista lida do armazenamento: completa campos que faltarem e aceita
// registros antigos (FichaID no lugar de id, datas em ano-mês-dia)
function normalizarFichas(lista) {
  if (!Array.isArray(lista)) {
    throw new Error('Os dados de fichas salvos não estão em uma lista válida.');
  }

  return lista
    .filter((ficha) => ficha && typeof ficha === 'object')
    .map((ficha, indice) => {
      const quantidade = Number(ficha.quantidade ?? 0);
      const valor = Number(ficha.valor ?? valorFicha);

      return {
        ...ficha,
        id: String(ficha.id ?? ficha.FichaID ?? `${Date.now()}-${indice}`),
        tipo: ficha.tipo ?? 'Ficha',
        local: ficha.local ?? 'Não informado',
        quantidade,
        valor,
        total: arredondar(Number(ficha.total ?? quantidade * valor)),
        data: formatarData(ficha.data),
        hora: ficha.hora ?? '', // fichas registradas antes desta mudança ficam sem hora
      };
    });
}

// Fila de operações: cada leitura/gravação espera a anterior terminar.
// Sem ela, dois registros quase simultâneos leem a mesma lista antiga e o segundo
// sobrescreve o primeiro (a ficha do primeiro se perde).
function enfileirar(filaRef, operacao) {
  const resultado = filaRef.current.then(operacao);
  filaRef.current = resultado.catch(() => {}); 
  return resultado;
}

// Hora de agora no horário de Brasília, no formato HH:MM (ex.: 14:35)
function horaAgora() {
  return new Date().toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: FUSO, // mesmo fuso das datas, para não depender do aparelho
  });
}

export function FichasProvider({ children }) {
  const { usuario } = useAuth();
  const [fichas, setFichas] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erroCarregamento, setErroCarregamento] = useState('');

  const fichasRef = useRef([]); // cópia sempre atual da lista, base de todas as gravações
  const erroRef = useRef(false); // true se a leitura inicial falhou
  const filaRef = useRef(Promise.resolve());
  const username = usuario?.usuario;

  // Oracle is the source of truth; on read failure, reject writes instead of assuming empty data.
  useEffect(() => {
    let ativo = true;
    if (!username) {
      fichasRef.current = [];
      erroRef.current = false;
      Promise.resolve().then(() => {
        if (ativo) {
          setFichas([]);
          setCarregando(false);
          setErroCarregamento('');
        }
      });
      return undefined;
    }

    erroRef.current = false;
    enfileirar(filaRef, async () => {
      setCarregando(true);
      try {
        const dados = await apiGet('/fichas');
        const fichasSalvas = normalizarFichas(dados);
        if (ativo) {
          fichasRef.current = fichasSalvas;
          setFichas(fichasSalvas);
          setErroCarregamento('');
        }
      } catch (erro) {
        if (ativo) {
          console.log('Erro ao carregar fichas:', erro);
          erroRef.current = true;
          setErroCarregamento(
            'Não foi possível carregar as fichas do servidor. Nada será gravado até o problema ser resolvido.'
          );
        }
      } finally {
        if (ativo) setCarregando(false);
      }
    });
    return () => {
      ativo = false;
    };
  }, [username]);

  function alterarLista(operacao) {
    return enfileirar(filaRef, async () => {
      if (erroRef.current) {
        throw new Error(
          'As fichas do servidor não puderam ser carregadas. Nada foi gravado.'
        );
      }

      const { lista, resultado } = await operacao(fichasRef.current);
      fichasRef.current = lista;
      setFichas(lista);
      return resultado;
    });
  }

  async function recarregarFichas() {
    return enfileirar(filaRef, async () => {
      const dados = await apiGet('/fichas');
      const lista = normalizarFichas(dados);
      fichasRef.current = lista;
      erroRef.current = false;
      setFichas(lista);
      setErroCarregamento('');
    });
  }

  // Fichas que o usuário logado pode ver: só as do restaurante dele.
  // O administrador (perfil 'admin') vê as de todos os restaurantes
  const fichasVisiveis =
    usuario?.perfil === 'admin'
      ? fichas
      : fichas.filter((f) => usuario?.restaurante && f.restaurante === usuario.restaurante);

  // Função para gerar o ID, validar os dados e registrar a ficha na lista.
  // Aceita dois formatos de chamada:
  //   adicionarFicha(tipo, quantidade)                 -> cadastro rápido (popup)
  //   adicionarFicha({ tipo, local, quantidade, valor }) -> cadastro detalhado
  // Devolve a ficha criada; se algo estiver inválido ou a gravação falhar, lança um erro
  // ATUALIZAÇÃO: Nenhum dos campos aceita NANs nem infinitos e a quantidade agora deverá ser um inteiro positivo.
  async function adicionarFicha(registro, quantidadeRapida) {
    const dados =
      typeof registro === 'string'
        ? { tipo: registro, quantidade: quantidadeRapida }
        : registro;

    const tipo = String(dados?.tipo ?? '').trim();
    const quantidade = Number(dados?.quantidade);
    const valor = Number(dados?.valor ?? valorFicha);

        // Só usados nas fichas de convênio: a empresa que recebe (destino) e o pedido de origem
    if (!tipo) {
      throw new Error('Informe o tipo da ficha.');
    }

    if (!Number.isInteger(quantidade) || quantidade <= 0) {
      throw new Error('A quantidade deve ser um número inteiro maior que zero.');
    }

    if (!Number.isFinite(valor) || valor < 0) {
      throw new Error('Informe um valor válido.');
    }

    if (tipo === TIPOS.CONVENIO) {
      throw new Error('Fichas de convênio são geradas ao aprovar o pedido.');
    }

    if (!podeFazer(usuario, 'adicionarFicha')) {
      throw new Error('Seu perfil não tem permissão para registrar este tipo de ficha.');
    }

    const restaurante = dados?.restaurante ?? usuario?.restaurante;
    if (!restaurante) {
      throw new Error('Restaurante não informado.');
    }

    const novaFicha = {
      tipo,
      local: String(dados?.local ?? '').trim() || 'Não informado',
      quantidade,
      valor,
      total: arredondar(quantidade * valor),
      data: dados?.data ? formatarData(dados.data) : dataHoje(),
      hora: horaAgora(), // hora em que a venda foi registrada
      restaurante,
    };

    return alterarLista(async (lista) => {
      const criada = await apiPost('/fichas', {
        tipo,
        quantidade,
        local: novaFicha.local,
      });
      return {
        lista: [...lista, normalizarFichas([criada])[0]],
        resultado: criada,
      };
    });
  }

//Verificação local para validar se o usuário tem permissão para emitar ou validar fichas

  async function emitirValesQr(tipo, quantidade) {
    if (!podeFazer(usuario, 'emitirValeQr')) {
      throw new Error('Seu perfil não tem permissão para emitir vales QR.');
    }
    return apiPost('/fichas/vales', { tipo, quantidade });
  }

  async function resgatarValeQr(token) {
    if (!podeFazer(usuario, 'validarValeQr')) {
      throw new Error('Seu perfil não tem permissão para validar vales QR.');
    }
    return alterarLista(async (lista) => {
      const resgatada = await apiPost('/fichas/vales/resgatar', { token });
      const normalizada = normalizarFichas([resgatada])[0];
      return {
        lista: [...lista, normalizada],
        resultado: normalizada,
      };
    });
  }

  // Remove uma única ficha, pelo id (usada na tela de Histórico)
  // Só perfis com a permissão "excluirFicha" (ver data/permissoes.js) podem excluir
  async function removerFicha(id) {
    if (!podeFazer(usuario, 'excluirFicha')) {
      throw new Error('Seu perfil não tem permissão para excluir fichas.');
    }

    await alterarLista(async (lista) => {
      const ficha = lista.find((item) => item.id === String(id));
      if (!ficha) throw new Error('Ficha não encontrada no servidor.');
      await apiDelete(`/fichas/${encodeURIComponent(id)}`);
      return {
        lista: lista.filter((item) => item.id !== String(id)),
        resultado: undefined,
      };
    });
  }

  // Fichas de um dia. Sem argumento, usa hoje; aceita Date, 'dd/mm/aaaa' ou 'aaaa-mm-dd'
  function fichasDoDia(data = new Date()) {
    const dataFormatada = formatarData(data);
    return fichasVisiveis.filter((ficha) => ficha.data === dataFormatada);
  }


  // Garante que os elementos das listas somados sejam adicionados ao histórico
  function fichasConsideradas(data) {
    return data === undefined || data === null ? fichasVisiveis : fichasDoDia(data);
  }

  // Quantidade de fichas registradas, soma o campo registrado "quantidade" da lista, de cada pedido.
   function totalFichas(data) {
    return fichasConsideradas(data).reduce((soma, ficha) => soma + ficha.quantidade, 0);
   }

  // Receita total gerada no pedido de fichas registrada
  function receitaTotal(data) {
    return arredondar (
      fichasConsideradas(data).reduce((soma, ficha) => soma + ficha.total, 0)
    )
  }


  // Disponibiliza apenas estas funções e dados para as telas. A lista só pode ser
  const valorContexto = {
    fichas: fichasVisiveis,
    carregando,
    erroCarregamento,
    adicionarFicha,
    emitirValesQr,
    resgatarValeQr,
    removerFicha,
    recarregarFichas,
    fichasDoDia,
    totalFichas,
    receitaTotal,
  };

  return (
    <FichasContext.Provider value={valorContexto}>
      {children}
    </FichasContext.Provider>
  );
}

// Exporta o acesso ao contexto para ser utilizado em outros componentes
export function useFichas() {
  const context = useContext(FichasContext);
  if (!context) {
    throw new Error('useFichas deve ser utilizado somente em contexto com um FichasProvider');
  }
  return context;
}