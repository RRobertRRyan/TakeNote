/**
 * Ponto único de log do front-end. Recebe só método, caminho e status:
 * nunca o corpo, os cabeçalhos ou os parâmetros da URL, que podem ter dados pessoais.
 * Em produção não escreve nada no console.
 */
export function registrarFalha(metodo, caminho, status) {
  if (import.meta.env.DEV) {
    console.warn(`[api] ${metodo} ${caminho.split('?')[0]}: ${status}`);
  }
}
