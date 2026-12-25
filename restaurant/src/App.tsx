import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { StoreProvider } from './store/StoreContext';
import Layout from './components/layout/Layout';
import Dashboard from './pages/Dashboard';
import Orders from './pages/Orders';
import OrderEditor from './pages/OrderEditor';
import Tables from './pages/Tables';
import MenuPage from './pages/MenuPage';
import Customers from './pages/Customers';
import Reports from './pages/Reports';
import Settings from './pages/Settings';

export default function App() {
  return (
    <StoreProvider>
      <HashRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="orders" element={<Orders />} />
            <Route path="orders/new" element={<OrderEditor />} />
            <Route path="orders/:id/edit" element={<OrderEditor />} />
            <Route path="tables" element={<Tables />} />
            <Route path="menu" element={<MenuPage />} />
            <Route path="customers" element={<Customers />} />
            <Route path="reports" element={<Reports />} />
            <Route path="settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </HashRouter>
    </StoreProvider>
  );
}
