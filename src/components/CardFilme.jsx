import { Link } from 'react-router-dom';
import { enderecoDoFilme } from '../services/filmes.js';
import BotoesStatus from './BotoesStatus.jsx';
import NotaFilme from './NotaFilme.jsx';
import Poster from './Poster.jsx';

export default function CardFilme({ filme, onAtualizar }) {
  return (
    <article className="card-filme">
      <Link to={enderecoDoFilme(filme)} className="card-link">
        <Poster filme={filme} comAno />
        <h3>{filme.titulo}</h3>
      </Link>
      <p className="card-meta">{[filme.ano, filme.genero].filter(Boolean).join(', ')}</p>
      <NotaFilme filme={filme} />
      <BotoesStatus filme={filme} onAtualizar={onAtualizar} />
    </article>
  );
}
