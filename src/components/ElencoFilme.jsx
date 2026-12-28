import { resolverImagem, TAMANHOS_POSTER } from '../utils/tmdbMedia.js';
import Imagem from './Imagem.jsx';

export default function ElencoFilme({ elenco }) {
  return (
    <section>
      <h2 className="titulo-secao">Elenco</h2>
      <ul className="elenco">
        {elenco.map(({ nome, personagem, fotoUrl }) => (
          <li key={`${nome}-${personagem}`}>
            <Imagem urls={[resolverImagem(fotoUrl, TAMANHOS_POSTER.miniatura)]}>
              <span className="elenco-sem-foto" aria-hidden="true">{nome[0]}</span>
            </Imagem>
            <strong>{nome}</strong>
            {personagem && <span className="card-meta">{personagem}</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}
