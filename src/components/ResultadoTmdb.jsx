import { useState } from 'react';
import { Link } from 'react-router-dom';
import { importarDoTmdb } from '../services/api.js';
import Poster from './Poster.jsx';

export default function ResultadoTmdb({ filme, filmeId: idInicial }) {
  const [filmeId, setFilmeId] = useState(idInicial);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState('');

  async function adicionar() {
    setEnviando(true);
    setErro('');
    try {
      setFilmeId((await importarDoTmdb(filme.tmdbId)).id);
    } catch (e) {
      setErro(e.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <li className="resultado">
      <Poster filme={{ ...filme, id: filme.tmdbId }} />
      <div>
        <h2>{filme.titulo}</h2>
        <p className="card-meta">{filme.ano ?? 'Sem data de lançamento'}</p>
        {filme.sinopse && <p className="resultado-sinopse">{filme.sinopse}</p>}
        {filmeId ? (
          <p>No catálogo. <Link to={`/filmes/${filmeId}`}>Ver filme</Link></p>
        ) : (
          <button
            type="button"
            className="botao"
            aria-label={`Adicionar ${filme.titulo} ao catálogo`}
            disabled={enviando}
            onClick={adicionar}
          >
            {enviando ? 'Adicionando...' : 'Adicionar'}
          </button>
        )}
        {erro && <p className="erro" role="alert">{erro}</p>}
      </div>
    </li>
  );
}
