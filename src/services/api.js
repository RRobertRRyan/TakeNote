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

/** filtros: { titulo, genero, ano, status }; valores vazios são ignorados. */
export function buscarFilmes(filtros = {}) {
  const preenchidos = Object.entries(filtros).filter(([, valor]) => valor);
  return requisitar(`/filmes?${new URLSearchParams(preenchidos)}`);
}
export const buscarFilme = (id) => requisitar(`/filmes/${id}`);
export const buscarGeneros = () => requisitar('/filmes/generos');

export const buscarEstante = (status) => requisitar(`/estante/${status}`);
export const sortearFilme = () => requisitar('/estante/sorteio');

/** Marca ou desmarca o filme e devolve a versão atualizada dele. */
export const alternarStatus = (filme, status) =>
  requisitar(`/estante/${status}/${filme.id}`, filme.status.includes(status) ? 'DELETE' : 'PUT');

export const buscarAvaliacoes = (filmeId) => requisitar(`/filmes/${filmeId}/avaliacoes`);
export const salvarAvaliacao = (filmeId, dados) => requisitar(`/filmes/${filmeId}/avaliacao`, 'PUT', dados);
export const excluirAvaliacao = (filmeId) => requisitar(`/filmes/${filmeId}/avaliacao`, 'DELETE');
export const buscarDiario = () => requisitar('/diario');

/** Cada resultado: { filme, filmeId }; filmeId é nulo se o filme ainda não está no catálogo. */
export const buscarNoTmdb = (titulo) => requisitar(`/tmdb/filmes?${new URLSearchParams({ titulo })}`);
export const importarDoTmdb = (tmdbId) => requisitar(`/tmdb/filmes/${tmdbId}`, 'POST');
