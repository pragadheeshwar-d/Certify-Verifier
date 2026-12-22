import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { VerifyCertificatePage } from './pages/VerifyCertificatePage';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<VerifyCertificatePage />} />
        <Route path="/verify" element={<VerifyCertificatePage />} />
        <Route path="/verify/:code" element={<VerifyCertificatePage />} />
        <Route path="*" element={<Navigate to="/verify" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
