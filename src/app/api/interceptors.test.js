import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";

import {
  classificarFalhaDeRefresh,
  registrarClassificacaoDeRefresh,
  registrarInterceptores,
} from "./interceptors.js";

const erro401 = (data) => ({ response: { status: 401, data } });

describe("classificarFalhaDeRefresh", () => {
  it("classifica 401 sem corpo como cookie ausente", () => {
    assert.equal(classificarFalhaDeRefresh(erro401("")), "cookie ausente");
    assert.equal(classificarFalhaDeRefresh(erro401(undefined)), "cookie ausente");
    assert.equal(classificarFalhaDeRefresh(erro401(null)), "cookie ausente");
  });

  it("classifica 401 com JSON como token inválido", () => {
    assert.equal(
      classificarFalhaDeRefresh(
        erro401({ mensagem: "Refresh token não encontrado ou expirado" }),
      ),
      "token inválido",
    );
  });

  it("ignora status diferente de 401", () => {
    assert.equal(
      classificarFalhaDeRefresh({ response: { status: 500, data: "" } }),
      null,
    );
    assert.equal(classificarFalhaDeRefresh(new Error("falha de rede")), null);
  });
});

describe("registrarClassificacaoDeRefresh", () => {
  const warnOriginal = console.warn;
  let chamadas;

  afterEach(() => {
    console.warn = warnOriginal;
    chamadas = undefined;
  });

  it("registra a classificação quando habilitado", () => {
    chamadas = [];
    console.warn = (...args) => chamadas.push(args);

    registrarClassificacaoDeRefresh(erro401(""), { habilitado: true });

    assert.equal(chamadas.length, 1);
    assert.deepEqual(chamadas[0][1], { classificacao: "cookie ausente" });
  });

  it("não registra nada quando desabilitado", () => {
    chamadas = [];
    console.warn = (...args) => chamadas.push(args);

    registrarClassificacaoDeRefresh(erro401(""), { habilitado: false });

    assert.equal(chamadas.length, 0);
  });

  it("não registra o valor do cookie", () => {
    chamadas = [];
    console.warn = (...args) => chamadas.push(args);

    registrarClassificacaoDeRefresh(
      erro401({ mensagem: "Refresh token não encontrado ou expirado" }),
      { habilitado: true },
    );

    const registro = JSON.stringify(chamadas[0]);
    assert.equal(registro.includes("refresh_token="), false);
    assert.equal(registro.includes("eyJ"), false);
  });
});

function criarClienteFalso() {
  const estado = {
    chamadasPost: 0,
    requisicoes: [],
    tratadorDeErro: null,
  };

  const cliente = (config) => {
    estado.requisicoes.push(config);
    return Promise.resolve({ data: "ok" });
  };

  cliente.interceptors = {
    request: { use: () => {} },
    response: {
      use: (_sucesso, erro) => {
        estado.tratadorDeErro = erro;
      },
    },
  };

  cliente.post = async () => {
    estado.chamadasPost += 1;
    return { data: { accessToken: "token-novo" } };
  };

  return { cliente, estado };
}

describe("registrarInterceptores", () => {
  it("não dispara refresh quando o login devolve 401", async () => {
    const { cliente, estado } = criarClienteFalso();
    registrarInterceptores(cliente);

    const erro = {
      config: { url: "/api/auth/sign-in" },
      response: { status: 401, data: { mensagem: "credenciais inválidas" } },
    };

    await assert.rejects(estado.tratadorDeErro(erro));
    assert.equal(estado.chamadasPost, 0);
  });

  it("não repete o refresh quando o próprio refresh devolve 401", async () => {
    const { cliente, estado } = criarClienteFalso();
    registrarInterceptores(cliente);

    const erro = {
      config: { url: "/api/auth/refresh" },
      response: { status: 401, data: "" },
    };

    await assert.rejects(estado.tratadorDeErro(erro));
    assert.equal(estado.chamadasPost, 0);
  });

  it("faz uma única chamada de refresh para dois 401 simultâneos", async () => {
    const { cliente, estado } = criarClienteFalso();
    registrarInterceptores(cliente);

    const erroA = {
      config: { url: "/api/lancamentos" },
      response: { status: 401, data: "" },
    };
    const erroB = {
      config: { url: "/api/usuarios" },
      response: { status: 401, data: "" },
    };

    await Promise.all([
      estado.tratadorDeErro(erroA),
      estado.tratadorDeErro(erroB),
    ]);

    assert.equal(estado.chamadasPost, 1);
    assert.equal(estado.requisicoes.length, 2);
  });
});
