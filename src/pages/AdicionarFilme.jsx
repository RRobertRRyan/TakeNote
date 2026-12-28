import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import ResultadoTmdb from '../components/ResultadoTmdb.jsx';
import { useUsuario } from '../context/UsuarioContext.jsx';
import { buscarNoTmdb } from '../services/api.js';

export default function AdicionarFilme() {
  const { usuario } = useUsuario();
  const [resultados, setResultados] = useState(null);
  const [buscando, setBuscando] = useState(false);
  const [erro, setErro] = useState('');

  if (usuario === undefined) return <p className="aviso">Carregando...</p>;
  if (usuario === null) return <Navigate to="/perfil" replace />;

  async function buscar(evento) {
    evento.preventDefault();
    const titulo = new FormData(evento.currentTarget).get('titulo');
    setBuscando(true);
    setErro('');
    setResultados(null);
    try {
      setResultados(await buscarNoTmdb(titulo));
    } catch (e) {
      setErro(e.message);
    } finally {
      setBuscando(false);
    }
  }

  return (
    <>
      <div className="cabecalho">
        <h1>Adicionar filme</h1>
      </div>
      <form className="filtros busca-tmdb" role="search" onSubmit={buscar}>
        <label>
          Nome do filme
          <input name="titulo" type="search" required maxLength="200" />
        </label>
        <button type="submit" className="botao" disabled={buscando}>Buscar</button>
      </form>

      {erro && <p className="erro" role="alert">{erro}</p>}
      {buscando && <p className="aviso">Buscando...</p>}
      {resultados?.length === 0 && <p className="aviso">Nenhum filme encontrado. Tente outro nome.</p>}
      {resultados?.length > 0 && (
        <ul className="resultados">
          {resultados.map(({ filme, filmeId }) => (
            <ResultadoTmdb key={filme.tmdbId} filme={filme} filmeId={filmeId} />
          ))}
        </ul>
      )}
      <p className="credito-tmdb">
        Dados e imagens do <a href="https://www.themoviedb.org">TMDB</a>. Este produto usa a API do TMDB, mas não é
        endossado nem certificado por ele.
      </p>
    </>
  );
}
