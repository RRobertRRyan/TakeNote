import { fundoCss, resolverFundos, resolverImagem, TAMANHOS_BACKDROP } from '../utils/tmdbMedia.js';

/** Faixa de largura total com a imagem do filme ao fundo. Sem backdrop, usa o pôster desfocado; sem nenhum, uma cor. */
export default function BannerFilme({ filme, children }) {
  const temBackdrop = resolverImagem(filme.backdropUrl, TAMANHOS_BACKDROP.padrao) !== null;
  return (
    <section className="banner">
      <div
        className={temBackdrop ? 'banner-imagem' : 'banner-imagem banner-desfocado'}
        style={{ backgroundImage: fundoCss(resolverFundos(filme)) }}
      />
      <div className="banner-conteudo">{children}</div>
    </section>
  );
}
