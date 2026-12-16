/**
 * Interceptores do cliente HTTP.
 * O token fica só em memória. Nenhuma função grava o token no navegador.
 */

import axios from "axios";

let tokenEmMemoria = null;
let renovacaoEmAndamento = null;
let avisarTokenRenovado = () => {};

export function setToken(token) {
  tokenEmMemoria = token || null;
}
/**
 * pega o token em memoria
 * **/
export function getToken() {
  return tokenEmMemoria;
}

export function registrarAvisoDeToken(funcao) {
  avisarTokenRenovado = typeof funcao === "function" ? funcao : () => {};
}

function logHabilitado() {
  return import.meta.env?.VITE_ENABLE_HTTP_LOG === "true";
}
/**
 * funcao para registrar erros de log habilitado
 * **/
function registrarErro(erro) {
  if (!logHabilitado()) return;

  const config = erro.config || {};
  const inicio = config.metadata?.inicio;

  const registro = {
    metodo: config.method?.toUpperCase(),
    caminho: (config.url || "").split("?")[0],
    status: erro.response?.status ?? "sem-resposta",
    duracaoMs: inicio ? Date.now() - inicio : null,
  };

  console.warn("[http]", registro);
}
/**
 *
 * **/
function isRotaDeRefresh(config) {
  return (config?.url || "").endsWith("/api/auth/refresh");
}

function isRotaDeLogin(config) {
  return (config?.url || "").endsWith("/api/auth/sign-in");
}

/**
 * Classifica a falha do refresh pelo contrato do backend.
 * 401 sem corpo: o cookie nao chegou ao controller.
 * 401 com JSON: o cookie chegou e o token nao existe no store.
 * Nao le nem registra o valor do cookie.
 */
export function classificarFalhaDeRefresh(erro) {
  if (erro?.response?.status !== 401) return null;

  const dados = erro.response.data;
  const temMensagem =
    (typeof dados === "string" && dados.trim().length > 0) ||
    (dados !== null && typeof dados === "object" && Object.keys(dados).length > 0);

  return temMensagem ? "token inválido" : "cookie ausente";
}

export function registrarClassificacaoDeRefresh(erro, { habilitado } = {}) {
  const classificacao = classificarFalhaDeRefresh(erro);
  const ativo = habilitado ?? logHabilitado();

  if (!classificacao || !ativo) return;

  console.warn("[http][refresh]", { classificacao });
}

function jaTemAuthorization(config) {
  const chaves = Object.keys(config.headers || {});
  return chaves.some((chave) => chave.toLowerCase() === "authorization");
}

function executarRefreshComCliente(client) {
  if (!renovacaoEmAndamento) {
    renovacaoEmAndamento = client
      .post("/api/auth/refresh")
      .then((resposta) => {
        const tokenNovo = resposta.data?.accessToken ||
          resposta.data?.token ||
          null;
        setToken(tokenNovo);
        try {
          avisarTokenRenovado(tokenNovo);
        } catch (e) {
          void e;
        }
        return tokenNovo;
      })
      .catch((erroRefresh) => {
        registrarClassificacaoDeRefresh(erroRefresh);
        setToken(null);
        try {
          avisarTokenRenovado(null);
        } catch (e) {
          void e;
        }
        throw erroRefresh;
      })
      .finally(() => {
        renovacaoEmAndamento = null;
      });
  }
  return renovacaoEmAndamento;
}
// fazer tste e depois chamas httpClient aqui importar do apiservice
export function refreshToken() {
  return executarRefreshComCliente(axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    withCredentials: true,
    headers: { "Content-Type": "application/json" },
  }));
}

export function registrarInterceptores(client) {
  client.interceptors.request.use((config) => {
    config.metadata = { ...(config.metadata || {}), inicio: Date.now() };

    if (!jaTemAuthorization(config)) {
      const token = getToken();
      if (token) {
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${token}`;
      }
    }

    return config;
  });

  client.interceptors.response.use(
    (resposta) => resposta,
    async (erro) => {
      registrarErro(erro);

      const config = erro.config;
      const resposta401 = erro.response?.status === 401;

      if (
        !config ||
        !resposta401 ||
        config._retry ||
        isRotaDeRefresh(config) ||
        isRotaDeLogin(config)
      ) {
        return Promise.reject(erro);
      }

      config._retry = true;
      await executarRefreshComCliente(client);
      return client(config);
    }
  );
}
