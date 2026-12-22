import { BrowserRouter, Route, Routes } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import Site from "./brand/Site";
import AdminPage from "./pages/Admin";
export default function App() {
  return (
    <HelmetProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/admin/*" element={<AdminPage />} />
          <Route path="/*" element={<Site />} />
        </Routes>
      </BrowserRouter>
    </HelmetProvider>
  );
}
