import { useId } from 'react';

const NOTAS = Array.from({ length: 10 }, (_, i) => (i + 1) / 2);
const formatar = (nota) => nota.toLocaleString('pt-BR');

/**
 * Sem onChange, apenas exibe a nota. Com onChange, vira um campo de meia em meia estrela:
 * dez radios invisíveis sobre as estrelas, então também funciona pelo teclado.
 */
export default function EstrelasAvaliacao({ nota = 0, onChange }) {
  const grupo = useId();
  const desenho = (
    <span className="estrelas-desenho" aria-hidden="true">
      ★★★★★
      <span className="estrelas-cheias" style={{ width: `${(nota / 5) * 100}%` }}>★★★★★</span>
    </span>
  );

  if (!onChange) {
    return (
      <span className="estrelas" role="img" aria-label={nota ? `Nota ${formatar(nota)} de 5` : 'Sem avaliações'}>
        {desenho}
      </span>
    );
  }
  return (
    <span className="estrelas estrelas-campo" role="radiogroup" aria-label="Nota">
      {desenho}
      <span className="estrelas-opcoes">
        {NOTAS.map((valor) => (
          <input
            key={valor}
            type="radio"
            name={grupo}
            value={valor}
            checked={nota === valor}
            onChange={() => onChange(valor)}
            aria-label={`${formatar(valor)} de 5`}
          />
        ))}
      </span>
    </span>
  );
}
