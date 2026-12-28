/** Imagem do filme ou, quando não há poster, uma capa tipográfica com o título. */
export default function Poster({ filme }) {
  if (filme.posterUrl) {
    return <img className="poster" src={filme.posterUrl} alt="" loading="lazy" />;
  }
  return (
    <span className={`poster poster-vazio poster-cor-${filme.id % 3}`} aria-hidden="true">
      <span>{filme.titulo}</span>
      <small>{filme.ano}</small>
    </span>
  );
}
