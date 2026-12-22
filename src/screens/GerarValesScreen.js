import { useRef, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import * as Print from 'expo-print';
import { useFichas, TIPOS } from '../context/FichasContext';
import { useAuth } from '../context/AuthContext';
import { useRestaurantes } from '../context/RestaurantesContext';
import Botao from '../components/Botao';
import { cores, espacos, fontes } from '../theme';

const MAXIMO_LOTE = 100;

function escaparHtml(texto) {
  return String(texto).replace(/[&<>"']/g, (caractere) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[caractere]);
}

function montarHtmlImpressao({ tipo, nomeRestaurante, expiraEm, conteudosQr }) {
  const nome = escaparHtml(nomeRestaurante);
  const validade = escaparHtml(expiraEm.replace('T00:00:00-03:00', ''));
  const itens = conteudosQr.map((conteudoQr) => `
    <article>
      <h2>${escaparHtml(tipo)}</h2>
      ${conteudoQr}
      <p>${nome}</p>
      <p>Válido até ${validade}</p>
      <small>Uso único — apresente ao Fiscal</small>
    </article>
  `).join('');

  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>
    @page{margin:12mm}
    body{font-family:Arial,sans-serif;margin:12mm;background:#fff;color:#000}
    main{display:grid;grid-template-columns:repeat(2,1fr);gap:8mm}
    article{border:1px solid #999;border-radius:8px;padding:6mm;text-align:center;break-inside:avoid;page-break-inside:avoid}
    h2{font-size:16pt;margin:0 0 3mm}
    img,svg{width:38mm;height:38mm;display:block;margin:0 auto}
    p{margin:2mm 0;font-size:10pt}
    small{font-size:9pt}
  </style></head><body><main>${itens}</main></body></html>`;
}

function imprimirHtmlWeb(html) {
  const doc = globalThis.document;
  if (!doc?.body) {
    throw new Error('Documento indisponível para impressão.');
  }

  const iframe = doc.createElement('iframe');
  iframe.setAttribute('aria-hidden', 'true');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  iframe.style.visibility = 'hidden';

  const limpar = () => {
    if (iframe.parentNode) {
      iframe.parentNode.removeChild(iframe);
    }
  };

  iframe.onload = () => {
    const win = iframe.contentWindow;
    if (!win) {
      limpar();
      return;
    }
    win.addEventListener('afterprint', limpar, { once: true });
    win.focus();
    win.print();
    setTimeout(limpar, 60000);
  };

  iframe.srcdoc = html;
  doc.body.appendChild(iframe);
}

export default function GerarValesScreen() {
  const { emitirValesQr } = useFichas();
  const { usuario } = useAuth();
  const { nomeDoRestaurante } = useRestaurantes();
  const qrRefs = useRef({});
  const cartaoRefs = useRef({});
  const [tipo, setTipo] = useState(TIPOS.MARMITA);
  const [quantidade, setQuantidade] = useState('1');
  const [vales, setVales] = useState([]);
  const [expiraEm, setExpiraEm] = useState('');
  const [erro, setErro] = useState('');
  const [processando, setProcessando] = useState(false);

  async function gerarVales() {
    const total = Number(quantidade);
    if (!Number.isInteger(total) || total < 1 || total > MAXIMO_LOTE) {
      setErro(`Informe uma quantidade de 1 a ${MAXIMO_LOTE}.`);
      return;
    }

    setErro('');
    setProcessando(true);
    try {
      const resposta = await emitirValesQr(tipo, total);
      setVales(resposta.vales);
      setExpiraEm(resposta.expiraEm);
    } catch (error) {
      setErro(error.message || 'Não foi possível emitir os vales.');
    } finally {
      setProcessando(false);
    }
  }

  async function imprimirVales() {
    setErro('');
    setProcessando(true);
    try {
      const nomeRestaurante = nomeDoRestaurante(usuario?.restaurante);

      if (Platform.OS === 'web') {
        const serializer = new XMLSerializer();
        const conteudosQr = vales.map((token) => {
          const svg = cartaoRefs.current[token]?.querySelector?.('svg');
          if (!svg) {
            throw new Error('Não foi possível preparar um QR Code para impressão.');
          }
          return serializer.serializeToString(svg);
        });
        const html = montarHtmlImpressao({
          tipo,
          nomeRestaurante,
          expiraEm,
          conteudosQr,
        });
        imprimirHtmlWeb(html);
        return;
      }

      const imagens = await Promise.all(
        vales.map((token) => new Promise((resolve, reject) => {
          const qr = qrRefs.current[token];
          if (!qr?.toDataURL) {
            reject(new Error('Não foi possível preparar um QR Code para impressão.'));
            return;
          }
          qr.toDataURL((data) => resolve(data));
        })),
      );
      const html = montarHtmlImpressao({
        tipo,
        nomeRestaurante,
        expiraEm,
        conteudosQr: imagens.map((base64) => `<img src="data:image/png;base64,${base64}" />`),
      });
      await Print.printAsync({ html });
    } catch (error) {
      setErro(error.message || 'Não foi possível abrir a impressão.');
    } finally {
      setProcessando(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.titulo}>Emitir vales de refeição</Text>
      <Text style={styles.descricao}>
        Cada QR Code representa uma ficha, pode ser usado uma vez e expira à meia-noite.
        A emissão consome a cota diária do restaurante. Imprima antes de sair desta tela:
        por segurança, os códigos não podem ser recuperados depois.
      </Text>

      <Text style={styles.label}>Tipo de ficha</Text>
      <View style={styles.tipos}>
        {[TIPOS.MARMITA, TIPOS.REFEICAO].map((opcao) => (
          <Pressable
            key={opcao}
            accessibilityRole="button"
            onPress={() => setTipo(opcao)}
            style={[styles.tipo, tipo === opcao && styles.tipoSelecionado]}
          >
            <Text style={[styles.tipoTexto, tipo === opcao && styles.tipoTextoSelecionado]}>
              {opcao}
            </Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.label}>Quantidade neste lote (máximo {MAXIMO_LOTE})</Text>
      <TextInput
        style={styles.campo}
        value={quantidade}
        onChangeText={setQuantidade}
        keyboardType="number-pad"
        maxLength={3}
        accessibilityLabel="Quantidade de vales"
      />
      {erro ? <Text style={styles.erro}>{erro}</Text> : null}

      <Botao
        titulo={processando ? 'Aguarde...' : 'Gerar QR Codes'}
        onPress={gerarVales}
      />
      {vales.length > 0 && (
        <>
          <Text style={styles.resumo}>
            {vales.length} vale(s) emitido(s) para {nomeDoRestaurante(usuario?.restaurante)}.
            A cota já foi reservada.
          </Text>
          <Botao
            titulo="Imprimir vales"
            variante="secundario"
            onPress={imprimirVales}
          />
          <View style={styles.grade}>
            {vales.map((token, indice) => (
              <View
                key={token}
                ref={(el) => {
                  if (el) {
                    cartaoRefs.current[token] = el;
                  } else {
                    delete cartaoRefs.current[token];
                  }
                }}
                style={styles.cartao}
              >
                <Text style={styles.cartaoTitulo}>{tipo} — {indice + 1}</Text>
                <QRCode
                  value={token}
                  size={160}
                  getRef={(ref) => {
                    if (ref) qrRefs.current[token] = ref;
                  }}
                />
                <Text style={styles.cartaoDescricao}>Uso único · expira hoje</Text>
              </View>
            ))}
          </View>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: espacos.g,
    backgroundColor: '#FFFFFF',
  },
  titulo: {
    color: cores.escura,
    fontSize: fontes.g,
    fontWeight: '700',
    marginBottom: espacos.p,
  },
  descricao: {
    color: cores.texto,
    fontSize: fontes.p,
    marginBottom: espacos.m,
  },
  label: {
    color: cores.texto,
    fontSize: fontes.p,
    fontWeight: '600',
    marginBottom: espacos.p,
  },
  tipos: {
    flexDirection: 'row',
    gap: espacos.p,
    marginBottom: espacos.m,
  },
  tipo: {
    flex: 1,
    borderColor: cores.borda,
    borderRadius: 8,
    borderWidth: 1,
    padding: espacos.m,
    alignItems: 'center',
  },
  tipoSelecionado: {
    borderColor: cores.primaria,
    backgroundColor: '#EAF4FA',
  },
  tipoTexto: { color: cores.texto },
  tipoTextoSelecionado: { color: cores.primaria, fontWeight: '700' },
  campo: {
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: 8,
    padding: espacos.m,
    fontSize: fontes.m,
    marginBottom: espacos.m,
  },
  erro: { color: cores.perigo, marginBottom: espacos.m },
  resumo: {
    color: cores.texto,
    fontWeight: '600',
    marginTop: espacos.m,
    marginBottom: espacos.m,
  },
  grade: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: espacos.m,
  },
  cartao: {
    width: 200,
    minHeight: 230,
    borderColor: cores.borda,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: espacos.p,
    backgroundColor: '#FFFFFF',
  },
  cartaoTitulo: {
    color: cores.escura,
    fontWeight: '700',
    marginBottom: espacos.p,
  },
  cartaoDescricao: {
    color: cores.texto,
    fontSize: fontes.p,
    marginTop: espacos.p,
  },
});
