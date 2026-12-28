/**
 * Funções puras que transformam os campos de imagem do JSON em links seguros para a página.
 * Nenhum valor é usado sem validação: aceita um caminho relativo do TMDB ("/abc.jpg") ou um link https.
 */
const BASE = 'https://image.tmdb.org/t/p/';
const CAMINHO_TMDB = /^\/[\w-]+\.(?:jpg|jpeg|png|webp)$/;
const LINK_TMDB = /^https:\/\/image\.tmdb\.org\/t\/p\/\w+\//;

export const TAMANHOS_POSTER = { miniatura: 'w185', compacto: 'w342', padrao: 'w500', original: 'original' };
export const TAMANHOS_BACKDROP = { medio: 'w780', padrao: 'w1280', original: 'original' };

/** Link https da imagem no tamanho pedido, ou null se não houver imagem utilizável. */
export function resolverImagem(valor, tamanho) {
  if (typeof valor !== 'string') return null;
  const texto = valor.trim();
  if (CAMINHO_TMDB.test(texto)) return `${BASE}${tamanho}${texto}`;
  if (!URL.canParse(texto)) return null;
  const endereco = new URL(texto);
  if (endereco.protocol !== 'https:') return null;
  return endereco.href.replace(LINK_TMDB, `${BASE}${tamanho}/`);
}

export const resolverPoster = (filme, tamanho = TAMANHOS_POSTER.padrao) => resolverImagem(filme?.posterUrl, tamanho);

/** Imagens para o fundo, em ordem de preferência: backdrop e, na falta dele, pôster. Vazia se não houver nenhuma. */
export function resolverFundos(filme, tamanho = TAMANHOS_BACKDROP.padrao) {
  return [resolverImagem(filme?.backdropUrl, tamanho), resolverPoster(filme)].filter(Boolean);
}

/** Primeira imagem que ainda não falhou ao carregar, ou null para mostrar o estado "sem capa". */
export const escolherImagem = (urls, falhas = []) => urls.find((url) => url && !falhas.includes(url)) ?? null;

/** Valor de background-image. Se uma imagem não carregar, o navegador mostra a seguinte. */
export function fundoCss(urls) {
  const imagens = urls.filter(Boolean).map((url) => `url("${url.replace(/["\\\n]/g, encodeURIComponent)}")`);
  return imagens.length > 0 ? imagens.join(', ') : undefined;
}

/** Arrays do JSON podem faltar ou vir null; para a tela, isso é uma lista vazia. */
export const lista = (valor) => (Array.isArray(valor) ? valor.filter((item) => item != null) : []);

/** Elenco dos detalhes: [{ nome, personagem, fotoUrl }]. */
export const lerElenco = (detalhes) => lista(detalhes?.credits?.cast).filter((ator) => ator.nome);

/** Cenas dos detalhes, só as que têm um link utilizável. */
export const lerGaleria = (detalhes) =>
  lista(detalhes?.images?.backdrops).filter((url) => resolverImagem(url, TAMANHOS_BACKDROP.padrao));
