import { registrarFalha } from './registro.js';

/** Status da estante, na ordem de exibição. As chaves são as mesmas do enum StatusFilme do back-end. */
export const STATUS = {
  QUERO_ASSISTIR: 'Quero Assistir',
  ASSISTIDO: 'Assistido',
  FAVORITO: 'Favorito',
};

/** Configuração pública, visível no navegador. Vazia quando a API está no mesmo domínio do site. */
const API = `${import.meta.env.VITE_API_URL ?? ''}/api`;

/** Toda chamada à API passa por aqui: é o lugar de tratar erros e registrar falhas. */
async function requisitar(caminho, metodo = 'GET', corpo) {
  let resposta;
  try {
    resposta = await fetch(`${API}${caminho}`, {
      credentials: API.startsWith('/') ? 'same-origin' : 'include',
      method: metodo,
      headers: corpo ? { 'Content-Type': 'application/json' } : undefined,
      body: corpo ? JSON.stringify(corpo) : undefined,
    });
  } catch {
    registrarFalha(metodo, caminho, 'sem conexão');
    throw new Error('Sem conexão com o servidor. Tente de novo em instantes.');
  }
  const dados = await resposta.json().catch(() => null);
  if (!resposta.ok) {
    registrarFalha(metodo, caminho, resposta.status);
    const erro = new Error(dados?.mensagem ?? 'O servidor não conseguiu responder. Tente de novo.');
    erro.status = resposta.status;
    throw erro;
  }
  return dados;
}

export const entrar = (dados) => requisitar('/auth/login', 'POST', dados);
export const sair = () => requisitar('/auth/logout', 'POST');
export const alterarSenha = (dados) => requisitar('/auth/senha', 'PUT', dados);
export const buscarUsuarioLogado = () => requisitar('/auth/eu');

const parametros = (valores) => new URLSearchParams(Object.entries(valores).filter(([, valor]) => valor));

/** Filmes salvos no banco. filtros: { titulo, genero, ano, status }; valores vazios são ignorados. */
export const buscarFilmes = (filtros = {}) => requisitar(`/filmes?${parametros(filtros)}`);
export const buscarFilme = (id) => requisitar(`/filmes/${id}`);
export const buscarGeneros = () => requisitar('/filmes/generos');

export const buscarEstante = (status) => requisitar(`/estante/${status}`);
export const sortearFilme = () => requisitar('/estante/sorteio');

/**
 * Marca ou desmarca o filme e devolve a versão atualizada dele.
 * Um filme que só existe no TMDB (sem id) é salvo no banco nesse momento.
 */
export async function alternarStatus(filme, status) {
  const novo = filme.id
    ? await requisitar(`/estante/${status}/${filme.id}`, filme.status.includes(status) ? 'DELETE' : 'PUT')
    : await requisitar(`/tmdb/filmes/${filme.tmdbId}/status/${status}`, 'PUT');
  return { ...novo, notaTmdb: filme.notaTmdb };
}

export const buscarAvaliacoes = (filmeId) => requisitar(`/filmes/${filmeId}/avaliacoes`);
/** Também salva o filme no banco, se ele só existir no TMDB. */
export const salvarAvaliacao = (filme, dados) =>
  requisitar(filme.id ? `/filmes/${filme.id}/avaliacao` : `/tmdb/filmes/${filme.tmdbId}/avaliacao`, 'PUT', dados);
export const excluirAvaliacao = (filmeId) => requisitar(`/filmes/${filmeId}/avaliacao`, 'DELETE');
export const buscarDiario = () => requisitar('/diario');

/** Listas prontas do TMDB. As chaves são as mesmas do enum CategoriaFilme do back-end. */
export const CATEGORIAS = {
  EM_ALTA_SEMANA: 'Em alta na semana',
  EM_ALTA_HOJE: 'Em alta hoje',
  EM_CARTAZ: 'Em cartaz nos cinemas',
  POPULARES: 'Populares',
  MAIS_BEM_AVALIADOS: 'Mais bem avaliados',
};

/** Mesmas chaves do enum OrdemFilme do back-end. */
export const ORDENS = {
  POPULARIDADE: 'Popularidade',
  NOTA: 'Melhor nota',
  LANCAMENTO: 'Mais recentes',
};

/**
 * Uma página do catálogo do TMDB: { filmes, pagina, totalPaginas }.
 * Com título, faz uma busca; com gênero, ano ou ordem, filtra; sem nada, mostra a categoria.
 */
export function buscarCatalogo({ categoria, titulo, generoId, ano, ordem }, pagina) {
  if (titulo) return requisitar(`/tmdb/busca?${parametros({ titulo, ano, pagina })}`);
  if (generoId || ano || ordem) return requisitar(`/tmdb/descobrir?${parametros({ generoId, ano, ordem, pagina })}`);
  return requisitar(`/tmdb/categorias/${categoria}?${parametros({ pagina })}`);
}
export const buscarGenerosTmdb = () => requisitar('/tmdb/generos');
/** { filme, duracao, generos, credits: { cast }, images: { backdrops }, trailerUrl, similares } */
export const buscarDetalhesTmdb = (tmdbId) => requisitar(`/tmdb/filmes/${tmdbId}`);
export const sincronizarFilme = (tmdbId) => requisitar(`/tmdb/filmes/${tmdbId}/sincronizar`, 'POST');

/** dados: { posterUrl, backdropUrl }; campo vazio remove a imagem. */
export const salvarImagens = (filmeId, dados) => requisitar(`/filmes/${filmeId}/imagens`, 'PUT', dados);
/** Liga os filmes salvos ao TMDB e busca as imagens que faltam. Devolve { atualizados, semImagem }. */
export const completarImagens = () => requisitar('/tmdb/filmes/imagens', 'POST');

/** Filmes salvos, listas e avaliações em um objeto JSON, sem dados da conta. */
export const exportarBackup = () => requisitar('/backup');
/** Soma o backup ao que já existe. Devolve { filmesNovos, filmesExistentes, avaliacoes }. */
export const importarBackup = (backup) => requisitar('/backup', 'POST', backup);
