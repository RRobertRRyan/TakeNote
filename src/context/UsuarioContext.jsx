import { createContext, useContext, useEffect, useState } from 'react';
import { buscarUsuarioLogado } from '../services/api.js';

const UsuarioContext = createContext(null);

/** usuario: undefined enquanto carrega, null para visitante, objeto quando logado. */
export function UsuarioProvider({ children }) {
  const [usuario, setUsuario] = useState(undefined);

  useEffect(() => {
    buscarUsuarioLogado().then(setUsuario).catch(() => setUsuario(null));
  }, []);

  return <UsuarioContext value={{ usuario, setUsuario }}>{children}</UsuarioContext>;
}

export const useUsuario = () => useContext(UsuarioContext);
