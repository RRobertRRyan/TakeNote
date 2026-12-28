import { resolverPoster, TAMANHOS_POSTER } from '../utils/tmdbMedia.js';
import Imagem from './Imagem.jsx';

/**
 * Capa do filme. Sem imagem cadastrada, ou se ela não carregar, mostra o estado "sem capa" com o título.
 * comAno exibe o selo do ano sobre a capa.
 */
export default function Poster({ filme, comAno = false, tamanho = TAMANHOS_POSTER.padrao }) {
  return (
    <span className="poster">
      <Imagem urls={[resolverPoster(filme, tamanho)]}>
        <span className="poster-vazio" aria-hidden="true">
          <span className="poster-titulo">{filme.titulo}</span>
          <span className="poster-sem-capa">Sem capa</span>
        </span>
      </Imagem>
      {comAno && filme.ano && <span className="poster-ano" aria-hidden="true">{filme.ano}</span>}
    </span>
  );
}
