
// Importa o React, necessário para utilizar os componentes e o contexto.
import React from "react";

// Importa ferramentas para renderizar e testar componentes React.
// act() garante que as atualizações do React sejam processadas durante os testes.
import TestRenderer, { act } from "react-test-renderer";

// Importa o provedor de autenticação e o hook que acessa suas informações.
import { AuthProvider, useAuth } from "../src/context/AuthContext";

// Importa a classe de erro da API e a função responsável pelas requisições.
import { ApiError, request } from "../src/services/api";

// Importa as funções responsáveis por salvar, recuperar e excluir dados da sessão.
import * as SessionStorage from "../src/services/sessionStorage";

// Simula o serviço da API para que os testes não dependam do servidor real.
jest.mock("../src/services/api", () => {

  // Cria uma classe de erro simulada para representar erros da API.
  class ApiError extends Error {
    constructor(message, status) {
      super(message); // Define a mensagem do erro.
      this.status = status; // Armazena o código HTTP do erro.
    }
  }

  // Define quais funções simuladas estarão disponíveis nos testes.
  return {
    ApiError,

    // Retorna a mensagem do erro ou uma mensagem genérica.
    messageOf: (error) =>
      error instanceof Error ? error.message : "Ocorreu um erro.",

    // Simula a função responsável por fazer requisições à API.
    request: jest.fn(),
  };
});

// Simula o armazenamento de dados da sessão.
jest.mock("../src/services/sessionStorage", () => ({
  // Simula a exclusão de um dado armazenado.
  deleteItemAsync: jest.fn(),

  // Simula a recuperação de um dado armazenado.
  getItemAsync: jest.fn(),

  // Simula o armazenamento de um dado.
  setItemAsync: jest.fn(),
}));

// Variável que armazenará os dados do contexto de autenticação.
let auth;

// Variável que armazenará o componente renderizado durante os testes.
let renderer;

// Componente auxiliar que acessa o contexto de autenticação.
function AuthConsumer() {
  // Obtém as informações e funções disponibilizadas pelo AuthContext.
  auth = useAuth();

  // Não precisa exibir nada na tela, pois serve apenas para acessar o contexto.
  return null;
}

// Função auxiliar que renderiza o provedor de autenticação.
async function renderAuthProvider() {
  // act() garante que as atualizações do React sejam processadas.
  await act(async () => {

    // Renderiza o AuthProvider, que disponibiliza o contexto de autenticação.
    renderer = TestRenderer.create(
      React.createElement(
        AuthProvider,
        null,
        React.createElement(AuthConsumer),
      ),
    );
  });
}

// Agrupa todos os testes relacionados ao AuthContext.
describe("AuthContext", () => {

  // Executa antes de cada teste.
  beforeEach(() => {

    // Limpa o histórico e os comportamentos configurados nos mocks.
    jest.resetAllMocks();

    // Reinicia as variáveis utilizadas nos testes.
    auth = null;
    renderer = null;

    // Simula que inicialmente não existe nenhum token salvo.
    SessionStorage.getItemAsync.mockResolvedValue(null);

    // Simula o salvamento de dados sem apresentar erros.
    SessionStorage.setItemAsync.mockResolvedValue(undefined);

    // Simula a exclusão de dados sem apresentar erros.
    SessionStorage.deleteItemAsync.mockResolvedValue(undefined);

    // Configura a requisição simulada para retornar uma resposta vazia.
    request.mockResolvedValue({});
  });

  // Executa depois de cada teste.
  afterEach(async () => {

    // Verifica se existe um componente renderizado.
    if (renderer) {

      // Desmonta o componente para limpar o ambiente do teste.
      await act(async () => renderer.unmount());
    }
  });

  // TESTE 1: Verifica se o login funciona e salva o token recebido.
  test("logs in with a trimmed email and saves the returned token", async () => {

    // Simula uma resposta da API contendo um token de autenticação.
    request.mockResolvedValue({ token: "token-123" });

    // Renderiza o provedor de autenticação.
    await renderAuthProvider();

    // Executa o processo de login.
    await act(async () => {
      // Envia o e-mail com espaços extras e a senha.
      await auth.login("  teste@email.com  ", "senha");
    });

    // Verifica se a requisição foi enviada para a rota correta.
    expect(request).toHaveBeenCalledWith("/api/auth/login", {

      // Confirma que foi utilizado o método POST.
      method: "POST",

      // Verifica se o e-mail foi enviado sem espaços extras.
      body: { email: "teste@email.com", password: "senha" },
    });

    // Verifica se o token recebido foi salvo no armazenamento.
    expect(SessionStorage.setItemAsync).toHaveBeenCalledWith(
      "hub.jwt",
      "token-123",
    );

    // Confirma se o token também foi atualizado no contexto.
    expect(auth.token).toBe("token-123");
  });

  // TESTE 2: Verifica o comportamento quando a API não retorna um token.
  test("rejects login when the API does not return a token", async () => {

    // Simula uma resposta da API sem o token de autenticação.
    request.mockResolvedValue({ usuario: { email: "teste@email.com" } });

    // Renderiza o provedor de autenticação.
    await renderAuthProvider();

    // Tenta realizar o login e verifica se o erro esperado é apresentado.
    await expect(auth.login("teste@email.com", "senha")).rejects.toThrow(
      "A API não retornou um token de acesso.",
    );

    // Confirma que nenhum token foi salvo.
    expect(SessionStorage.setItemAsync).not.toHaveBeenCalled();
  });

  // TESTE 3: Verifica se uma sessão salva pode ser recuperada.
  test("restores a saved session after validating its token", async () => {

    // Simula que existe um token salvo anteriormente.
    SessionStorage.getItemAsync.mockResolvedValue("token-salvo");

    // Simula a resposta da API ao validar esse token.
    request.mockResolvedValue({ usuario: { email: "teste@email.com" } });

    // Renderiza o provedor e permite que ele tente recuperar a sessão.
    await renderAuthProvider();

    // Verifica se a API foi chamada para validar a sessão salva.
    expect(request).toHaveBeenCalledWith("/api/auth/sessao", {
      token: "token-salvo",
    });

    // Confirma que o token recuperado foi mantido no contexto.
    expect(auth.token).toBe("token-salvo");

    // Confirma que o carregamento inicial foi finalizado.
    expect(auth.loading).toBe(false);
  });

  // TESTE 4: Verifica se uma sessão expirada é excluída.
  test("deletes an expired saved session after a 401 response", async () => {

    // Simula que existe um token expirado salvo.
    SessionStorage.getItemAsync.mockResolvedValue("token-expirado");

    // Simula uma resposta HTTP 401, indicando que a sessão não está autorizada.
    request.mockRejectedValue(new ApiError("Sessão expirada", 401));

    // Renderiza o provedor de autenticação.
    await renderAuthProvider();

    // Verifica se o token expirado foi excluído do armazenamento.
    expect(SessionStorage.deleteItemAsync).toHaveBeenCalledWith("hub.jwt");

    // Confirma que não existe mais um token ativo no contexto.
    expect(auth.token).toBe(null);

    // Confirma que o carregamento foi finalizado.
    expect(auth.loading).toBe(false);
  });

  // TESTE 5: Verifica se o logout encerra a sessão e exclui o token.
  test("logs out and deletes the saved token", async () => {

    // Renderiza o provedor de autenticação.
    await renderAuthProvider();

    // Executa a função de logout.
    await act(async () => {
      await auth.logout();
    });

    // Verifica se o token salvo foi excluído do armazenamento.
    expect(SessionStorage.deleteItemAsync).toHaveBeenCalledWith("hub.jwt");

    // Confirma que o contexto não possui mais um token ativo.
    expect(auth.token).toBe(null);
  });
});
