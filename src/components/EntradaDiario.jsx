import EstrelasAvaliacao from './EstrelasAvaliacao.jsx';

/** Uma avaliação. O título é o filme (no diário) ou o autor (na página do filme). */
export default function EntradaDiario({ avaliacao, titulo }) {
  const [ano, mes, dia] = avaliacao.dataAssistido.split('-');
  return (
    <li className="entrada">
      <div className="entrada-topo">
        <strong>{titulo}</strong>
        <EstrelasAvaliacao nota={avaliacao.nota} />
        <time dateTime={avaliacao.dataAssistido}>{`${dia}/${mes}/${ano}`}</time>
      </div>
      {avaliacao.resenha && <p>{avaliacao.resenha}</p>}
    </li>
  );
}
