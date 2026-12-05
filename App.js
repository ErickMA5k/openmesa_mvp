import { NavigationContainer } from '@react-navigation/native';
import { AuthProvider } from './src/context/AuthContext';
import { FichasProvider } from './src/context/FichasContext';
import { RestaurantesProvider } from './src/context/RestaurantesContext';
import AppNavigator from './src/navigation/AppNavigator';
import "reflect-metadata";

export default function App() {
  return (
    <AuthProvider>
      <RestaurantesProvider>
        <FichasProvider>
          <NavigationContainer>
            <AppNavigator />
          </NavigationContainer>
        </FichasProvider>
      </RestaurantesProvider>
    </AuthProvider>
  );
}
