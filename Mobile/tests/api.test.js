// Guarda a URL original da API para restaurá-la depois dos testes.
const originalApiUrl = process.env.EXPO_PUBLIC_API_URL;
// Guarda a função fetch original do ambiente.
const originalFetch = global.fetch;
// Variável que receberá o serviço da API.
let api;

// Função auxiliar que simula uma resposta da API em formato JSON.
function jsonResponse(data, { ok = true, status = 200 } = {}) {
  return {
    ok, // Indica se a requisição foi bem-sucedida.
    status,// Código HTTP da resposta (200, 401, 500 etc.).
    // Simula a conversão da resposta para JSON.
    json: jest.fn().mockResolvedValue(data),
  };
}

// Agrupa todos os testes relacionados ao serviço da API.
describe("API service", () => {
  beforeEach(() => {
     // Limpa os módulos carregados para que sejam importados novamente.
    jest.resetModules();

    // Define uma URL fictícia para simular o endereço da API.
    // Os espaços e as barras extras servem para testar a limpeza da URL.
    process.env.EXPO_PUBLIC_API_URL = " https://api.example.test/// ";
    // Substitui o fetch real por uma função simulada do Jest.
    global.fetch = jest.fn();
    // Importa novamente o serviço da API.
    api = require("../src/services/api");
  });
  // Executa depois de cada teste.
  afterEach(() => {
    // Restaura os temporizadores reais do ambiente.
    jest.useRealTimers();
    // Restaura a variável de ambiente original.
    // Se ela não existia antes, remove a variável.
    if (originalApiUrl === undefined) {
      delete process.env.EXPO_PUBLIC_API_URL;
    } else {
      process.env.EXPO_PUBLIC_API_URL = originalApiUrl;
    }
      // Restaura a função fetch original.
    global.fetch = originalFetch;
  });

    // TESTE 1: Verifica se a URL da API é normalizada.
  test("normalizes whitespace and trailing slashes in the API URL", () => {
   // Confirma que os espaços e as barras extras foram removidos.
    expect(api.API_URL).toBe("https://api.example.test");
  });
  // TESTE 2: Verifica se uma requisição POST envia os dados em JSON.
  test("sends a POST request with JSON body and content type", async () => {
    // Simula uma resposta bem-sucedida da API contendo um token.
    global.fetch.mockResolvedValue(jsonResponse({ token: "token-test" }));
 // Executa uma requisição POST para a rota de login.
    await api.request("/api/auth/login", {
      method: "POST",
          // Dados enviados para a API.
      body: { email: "test@example.com", password: "password" },
    });
// Verifica se o fetch foi chamado com o endereço correto.
    expect(global.fetch).toHaveBeenCalledWith(
      "https://api.example.test/api/auth/login",
// Confere se as configurações da requisição estão corretas.
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({
          Accept: "application/json",
          "Content-Type": "application/json",
        }),
        // Verifica se os dados foram convertidos para JSON.
        body: JSON.stringify({
          email: "test@example.com",
          password: "password",
        }),
      }),
    );
  });

    // TESTE 3: Verifica se o token de autenticação é enviado.
  test("adds the bearer token when provided", async () => {
  // Simula uma resposta da API com uma lista vazia de questões.
    global.fetch.mockResolvedValue(jsonResponse({ questoes: [] }));
 // Faz uma requisição enviando um token de autenticação.
    await api.request("/api/questoes", { token: "token-test" });
// Verifica se o endereço e o cabeçalho Authorization estão corretos.
    expect(global.fetch).toHaveBeenCalledWith(
      "https://api.example.test/api/questoes",
      expect.objectContaining({
        headers: expect.objectContaining({
          // Confirma que o token foi enviado no formato Bearer.
          Authorization: "Bearer token-test",
        }),
      }),
    );
  });

  // TESTE 4: Verifica se os dados JSON são retornados corretamente.
  test("returns successful JSON response", async () => {
   // Cria um exemplo de resposta bem-sucedida.
    const data = { mensagem: "Sucesso", questoes: [] };
      // Simula a resposta da API.
    global.fetch.mockResolvedValue(jsonResponse(data));

    // Verifica se a requisição retorna exatamente os dados esperados.
    await expect(api.request("/api/questoes")).resolves.toEqual(data);
  });

  // TESTE 5: Verifica se os erros da API são tratados corretamente.
  test("preserves the API error message and status", async () => {

    // Simula uma resposta de erro HTTP 401 (não autorizado).
    global.fetch.mockResolvedValue(
      jsonResponse(
        { mensagem: "Credenciais inválidas" },
        { ok: false, status: 401 },
      ),
    );

    // Verifica se o erro mantém a mensagem e o código HTTP recebidos.
    await expect(api.request("/api/auth/login")).rejects.toMatchObject({
      message: "Credenciais inválidas",
      status: 401,
    });
  });

  // TESTE 6: Verifica o tratamento de erros de conexão.
  test("maps network TypeErrors to the connection message", async () => {

    // Simula uma falha de conexão com a API.
    global.fetch.mockRejectedValue(new TypeError("Failed to fetch"));

    // Confirma que o erro é convertido em uma mensagem mais clara.
    await expect(api.request("/api/auth/login")).rejects.toThrow(
      "Não foi possível conectar à API. Verifique sua conexão e o endereço do servidor.",
    );
  });

  // TESTE 7: Verifica o comportamento quando a resposta não é um JSON válido.
  test("reports an unexpected response when successful response is not JSON", async () => {

    // Simula uma resposta HTTP bem-sucedida, mas com JSON inválido.
    global.fetch.mockResolvedValue({
      ok: true,
      status: 200,

      // Simula uma falha ao tentar converter a resposta para JSON.
      json: jest.fn().mockRejectedValue(new SyntaxError("Invalid JSON")),
    });

    // Verifica se o aplicativo apresenta uma mensagem de resposta inesperada.
    await expect(api.request("/api/questoes")).rejects.toThrow(
      "O servidor enviou uma resposta inesperada. Tente novamente.",
    );
  });

  // TESTE 8: Verifica se o aplicativo identifica a ausência da URL da API.
  test("reports when the API URL is not configured", async () => {

    // Define a URL como vazia para simular uma configuração incorreta.
    process.env.EXPO_PUBLIC_API_URL = " ";

    // Limpa os módulos para carregar novamente o serviço com a URL vazia.
    jest.resetModules();
    api = require("../src/services/api");

    // Confirma que o serviço apresenta a mensagem de configuração ausente.
    await expect(api.request("/api/questoes")).rejects.toThrow(
      "O endereço do serviço não foi configurado para este aplicativo.",
    );

    // Confirma que nenhuma requisição foi enviada.
    expect(global.fetch).not.toHaveBeenCalled();
  });

  // TESTE 9: Verifica se uma requisição que demora demais gera um timeout.
  test("reports a timeout when the request exceeds the limit", async () => {

    // Ativa temporizadores simulados para controlar o tempo no teste.
    jest.useFakeTimers();

    // Simula uma requisição que só será interrompida quando receber um abort.
    global.fetch.mockImplementation(
      (_url, { signal }) =>
        new Promise((_resolve, reject) => {
          signal.addEventListener(
            "abort",
            // Quando a requisição for interrompida, gera um erro.
            () => reject(new Error("Aborted")),
            { once: true },
          );
        }),
    );

    // Inicia a requisição à API.
    const request = api.request("/api/questoes");

    // Prepara a verificação da mensagem de timeout.
    const assertion = expect(request).rejects.toThrow(
      "O servidor demorou para responder. Tente novamente.",
    );

    // Avança o relógio simulado em 20 segundos.
    await jest.advanceTimersByTimeAsync(20_000);

    // Aguarda e confirma o resultado esperado.
    await assertion;
  });
});