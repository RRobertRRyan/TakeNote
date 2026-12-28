import { useEffect, useState } from 'react';
import { buscarFilmes } from '../services/api.js';
import { trocarFilme } from '../services/filmes.js';
import GradeFilmes from './GradeFilmes.jsx';

/** Filmes salvos no banco: aparecem quando o TMDB não está disponível. */
export default function CatalogoLocal() {
  const [filmes, setFilmes] = useState([]);

  useEffect(() => {
    buscarFilmes().then(setFilmes).catch(() => {}); // a página já mostra o erro do catálogo
  }, []);

  if (filmes.length === 0) return null;
  return (
    <section>
      <h2 className="titulo-secao">Filmes salvos no TakeFilme</h2>
      <GradeFilmes filmes={filmes} onAtualizar={(novo) => setFilmes((atuais) => trocarFilme(atuais, novo))} />
    </section>
  );
}
