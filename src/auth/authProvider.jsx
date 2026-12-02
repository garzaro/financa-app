import { useCallback, useEffect, useMemo, useState } from "react";
import { jwtDecode } from "jwt-decode";
import { AuthService } from "@/app/service/authService.js";
import { setToken, registrarAvisoDeToken, refreshToken } from "@/app/api/interceptors.js";
import { AuthContext } from "@/auth/authContext.jsx";
import { httpClient } from "@/app/api/apiservice.js";

const CHAVE_SESSAO_REFRESH = "financa-app:tem-sessao";

/**
 * Fonte de verdade do estado global de autenticação.
 * O token e o usuário ficam só em memória.
 */

/**Monta o usuário a partir das claims do JWT. Nunca lança erro.**/
function usuarioDasClaims(token) {
  if (!token) return null;

  try {
    const claims = jwtDecode(token);
    return {
      id: claims.sub ?? null,
      nomeCompleto: claims.nomeCompleto ?? null,
      email: claims.sub ?? null,
    };
  } catch (e) {
    void e;
    return null;
  }
}

export function AuthProvider({ children }) {
  const auth = useMemo(() => AuthService(), []);

  const [isAutenticado, setIsAutenticado] = useState(() => auth.isAutenticado());
  const [usuarioLogado, setUsuarioLogado] = useState(() => auth.getUsuarioLogado());
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let ativo = true;

    /**Um único handler trata token novo e token nulo, no boot e no 401.**/
    const handler = (tokenNovo) => {
      if (!ativo) return;

      setToken(tokenNovo);

      const usuario = usuarioDasClaims(tokenNovo);
      const ok = Boolean(tokenNovo);

      if (ok) {
        sessionStorage.setItem(CHAVE_SESSAO_REFRESH, "1");
        auth.login(tokenNovo, usuario);
      } else {
        sessionStorage.removeItem(CHAVE_SESSAO_REFRESH);
        auth.logout();
      }

      setIsAutenticado(ok);
      setUsuarioLogado(usuario);
    };

    registrarAvisoDeToken(handler);

    if (sessionStorage.getItem(CHAVE_SESSAO_REFRESH)) {
      /**Valida a sessão no backend antes de liberar a rota protegida.**/
      refreshToken()
        .catch(() => {
          sessionStorage.removeItem(CHAVE_SESSAO_REFRESH);
        })
        .finally(() => {
          if (ativo) setIsLoading(false);
        });
    } else {
      setIsLoading(false);
    }

    return () => {
      ativo = false;
      registrarAvisoDeToken(() => {});
    };
  }, [auth]);

  const iniciarSessao = useCallback((tokenDto) => {
    const token = tokenDto?.accessToken ?? tokenDto?.token ?? null;
    const usuario = usuarioDasClaims(token);

    auth.login(token, usuario);
    setToken(token);
    if (token) {
      sessionStorage.setItem(CHAVE_SESSAO_REFRESH, "1");
    } else {
      sessionStorage.removeItem(CHAVE_SESSAO_REFRESH);
    }
    setUsuarioLogado(usuario);
    setIsAutenticado(Boolean(token));
  }, [auth]);

  const logout = useCallback(async () => {
    try {
      await httpClient.post("/api/auth/logout");
    } catch (e) {
      // Ignora falha de logout no backend
      void e;
    }
    sessionStorage.removeItem(CHAVE_SESSAO_REFRESH);
    auth.logout();
    setToken(null);
    setUsuarioLogado(null);
    setIsAutenticado(false);
  }, [auth]);

  const contextValue = useMemo(() => ({
    isAutenticado,
    isAuthenticated: isAutenticado,
    isLoading,
    usuarioLogado,
    loggedUser: usuarioLogado,
    iniciarSessao,
    login: iniciarSessao,
    logout,
  }), [isAutenticado, isLoading, usuarioLogado, iniciarSessao, logout]);

  return (
    <AuthContext.Provider value={ contextValue }>
      {children}
    </AuthContext.Provider>
  );
}
