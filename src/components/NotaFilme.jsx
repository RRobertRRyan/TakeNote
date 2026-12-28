import EstrelasAvaliacao from './EstrelasAvaliacao.jsx';

const formatar = (nota) => nota.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

/** Mostra a média do TakeFilme ou, se ninguém avaliou aqui, a do público do TMDB (convertida para 5 estrelas). */
export default function NotaFilme({ filme }) {
  const local = filme.totalAvaliacoes > 0;
  const nota = local ? filme.media : (filme.notaTmdb ?? 0) / 2;
  let legenda = 'Sem avaliações';
  if (local) legenda = `${formatar(nota)} (${filme.totalAvaliacoes})`;
  else if (nota) legenda = `${formatar(nota)} no TMDB`;
  return (
    <p className="card-nota">
      <EstrelasAvaliacao nota={nota} />
      <span>{legenda}</span>
    </p>
  );
}
