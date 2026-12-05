import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../context/AuthContext';
import { podeFazer } from '../data/permissoes';
import { cores } from '../theme';

import LoginScreen from '../screens/LoginScreen';
import HomeScreen from '../screens/HomeScreen';
import AdicionarFichaScreen from '../screens/AdicionarFichaScreen';
import HistoricoScreen from '../screens/HistoricoScreen';
import GerenciarUsuariosScreen from '../screens/GerenciarUsuariosScreen';
import CalendarioScreen from '../screens/CalendarioScreen';
import QRCodeScreen from '../screens/QRCodeScreen';
import EmBreveScreen from '../screens/EmBreveScreen';
import RequisitarConvenioScreen from '../screens/RequisitarConvenioScreen';
import HistoricoConveniosScreen from '../screens/HistoricoConveniosScreens';
import AprovacaoConveniosScreen from '../screens/AprovacaoConveniosScreen';
import MarmitasConvenioScreen from '../screens/MarmitasConvenioScreen';
import RelatorioScreen from '../screens/RelatorioScreen';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  const { usuario } = useAuth();

  return (
    <Stack.Navigator
      screenOptions={{ contentStyle: { backgroundColor: cores.fundo } }}
    >
      {usuario ? (
        <>
          <Stack.Screen name="Home" component={HomeScreen} />
          <Stack.Screen name="Historico" component={HistoricoScreen} />
          <Stack.Screen
            name="Calendario"
            component={CalendarioScreen}
            options={{ title: 'Calendário' }}
          />

          {podeFazer(usuario, 'adicionarFicha') && (
            <>
              <Stack.Screen
                name="AdicionarFicha"
                component={AdicionarFichaScreen}
                options={{ title: 'Adicionar Ficha' }}
              />
              <Stack.Screen
                name="QRCode"
                component={QRCodeScreen}
                options={{ headerShown: false }}
              />
            </>
          )}

          {usuario.perfil === 'fiscal' && (
            <Stack.Screen
              name="MarmitasConvenio"
              component={MarmitasConvenioScreen}
              options={{ title: 'Marmitas de convênio' }}
            />
          )}

          {usuario.perfil === 'admin' && (
            <>
              <Stack.Screen
                name="Relatorios"
                component={RelatorioScreen}
                options={{ title: 'Relatórios' }}
              />
              <Stack.Screen
                name="AprovacaoConvenios"
                component={AprovacaoConveniosScreen}
                options={{ title: 'Aprovação de convênios' }}
              />
              <Stack.Screen
                name="GerenciarUsuarios"
                component={GerenciarUsuariosScreen}
                options={{ title: 'Gerenciar Usuários' }}
              />
            </>
          )}

          <Stack.Screen
            name="FazerPedido"
            component={RequisitarConvenioScreen}
            options={{ title: 'Fazer pedido' }}
          />
          <Stack.Screen
            name="HistoricoPedidos"
            component={HistoricoConveniosScreen}
            options={{ title: 'Histórico de pedidos' }}
          />
        </>
      ) : (
        <Stack.Screen name="Login" component={LoginScreen} />
      )}
    </Stack.Navigator>
  );
}