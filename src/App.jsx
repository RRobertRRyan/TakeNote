import { Link, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import DetalhesFilme from './pages/DetalhesFilme.jsx';
import Home from './pages/Home.jsx';
import LoginPerfil from './pages/LoginPerfil.jsx';
import MinhaEstante from './pages/MinhaEstante.jsx';

export default function App() {
  return (
    <>
      <Navbar />
      <main className="pagina">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/estante" element={<MinhaEstante />} />
          <Route path="/tmdb/:tmdbId" element={<DetalhesFilme />} />
          <Route path="/filmes/:id" element={<DetalhesFilme />} />
          <Route path="/perfil" element={<LoginPerfil />} />
          <Route
            path="*"
            element={<p className="aviso">Página não encontrada. <Link to="/">Voltar ao catálogo</Link></p>}
          />
        </Routes>
      </main>
      <footer className="rodape">
        <p>
          Dados e imagens do <a href="https://www.themoviedb.org">TMDB</a>. Este produto usa a API do TMDB, mas não é
          endossado nem certificado por ele.
        </p>
      </footer>
    </>
  );
}
