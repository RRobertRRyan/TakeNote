import { useEffect, useId, useRef } from 'react';

/** <dialog> nativo: prende o foco e fecha com Esc. Renderize só quando estiver aberto. */
export default function Modal({ titulo, onFechar, children }) {
  const ref = useRef(null);
  const tituloId = useId();

  useEffect(() => {
    const dialogo = ref.current;
    dialogo.showModal();
    return () => dialogo.close();
  }, []);

  return (
    <dialog
      ref={ref}
      className="modal"
      aria-labelledby={tituloId}
      onCancel={(evento) => {
        evento.preventDefault();
        onFechar();
      }}
    >
      <h2 id={tituloId}>{titulo}</h2>
      {children}
    </dialog>
  );
}
