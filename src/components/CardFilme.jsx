import { Link } from 'react-router-dom';
import BotoesStatus from './BotoesStatus.jsx';
import EstrelasAvaliacao from './EstrelasAvaliacao.jsx';
import Poster from './Poster.jsx';

export default function CardFilme({ filme, onAtualizar }) {
  return (
    <article className="card-filme">
      <Link to={`/filmes/${filme.id}`} className="card-link">
        <Poster filme={filme} />
        <h3>{filme.titulo}</h3>
      </Link>
      <p className="card-meta">{filme.ano}, {filme.genero}</p>
      <p className="card-nota">
        <EstrelasAvaliacao nota={filme.media} />
        {filme.totalAvaliacoes > 0 && (
          <span>{filme.media.toLocaleString('pt-BR', { minimumFractionDigits: 1 })} ({filme.totalAvaliacoes})</span>
        )}
      </p>
      <BotoesStatus filme={filme} onAtualizar={onAtualizar} />
    </article>
  );
}
