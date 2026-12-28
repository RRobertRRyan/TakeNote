import { chaveDoFilme } from '../services/filmes.js';
import CardFilme from './CardFilme.jsx';

export default function GradeFilmes({ filmes, onAtualizar }) {
  return (
    <div className="grade">
      {filmes.map((filme) => <CardFilme key={chaveDoFilme(filme)} filme={filme} onAtualizar={onAtualizar} />)}
    </div>
  );
}
