import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import DistribucionView from './views/DistribucionView';
import EstibadoresView from './views/EstibadoresView';
import OperacionesView from './views/OperacionesView';
import SeguridadView from './views/SeguridadView';
import TransportistaView from './views/TransportistaView';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/operaciones" replace />} />
        <Route path="/operaciones" element={<OperacionesView />} />
        <Route path="/seguridad" element={<SeguridadView />} />
        <Route path="/distribucion" element={<DistribucionView />} />
        <Route path="/estibadores" element={<EstibadoresView />} />
        <Route path="/transporte" element={<TransportistaView />} />
      </Routes>
    </BrowserRouter>
  );
}
