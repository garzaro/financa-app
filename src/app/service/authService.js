/**
 * Serviço dos dados de autenticação em memória.
 * O token e o usuário vivem só nesta sessão. Nada é gravado no navegador.
 */

let accessTokenEmMemoria = null;
let usuarioEmMemoria = null;

export const AuthService = () => {
  return {
    isAutenticado: () => {
      return Boolean(accessTokenEmMemoria);
    },

    login: (token, usuario) => {
      accessTokenEmMemoria = token || null;
      usuarioEmMemoria = token ? (usuario ?? null) : null;
    },

    logout: () => {
      accessTokenEmMemoria = null;
      usuarioEmMemoria = null;
    },

    getToken: () => accessTokenEmMemoria,

    getUsuarioLogado: () => usuarioEmMemoria,

    saveUsuarioLogado: (user) => {
      usuarioEmMemoria = user ?? null;
    },

    removeUsuarioAutenticado: () => {
      usuarioEmMemoria = null;
    },
  };
};
