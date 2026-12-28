/** Endereço da página do filme: pelo id local, se estiver salvo, ou pelo id do TMDB. */
export const enderecoDoFilme = (filme) => (filme.id ? `/filmes/${filme.id}` : `/tmdb/${filme.tmdbId}`);

/** Identificador que não muda quando o filme passa a ser salvo no banco. */
export const chaveDoFilme = (filme) => (filme.tmdbId ? `tmdb-${filme.tmdbId}` : `local-${filme.id}`);

/** Troca, na lista, a versão antiga do filme pela nova. */
export const trocarFilme = (filmes, novo) =>
  filmes.map((filme) => (chaveDoFilme(filme) === chaveDoFilme(novo) ? novo : filme));
