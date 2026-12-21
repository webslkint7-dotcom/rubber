import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './app/AuthProvider';
import { CartProvider } from './app/CartProvider';
import { ErrorBoundary } from './app/ErrorBoundary';
import { AppRouter } from './app/Router';

export function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AuthProvider>
          <CartProvider>
            <AppRouter />
          </CartProvider>
        </AuthProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;
