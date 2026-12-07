process.env.EXPO_PUBLIC_API_URL = 'https://api.example.test/api/';

const { requisicao, API_BASE_URL, login } = require('../lib/api');

describe('Testes da API - Banco de Português', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  test('normaliza uma URL base que já termina em /api', () => {
    expect(API_BASE_URL).toBe('https://api.example.test');
  });

  test('Deve realizar uma requisição com sucesso', async () => {
    global.fetch.mockResolvedValue({
      ok: true,
      status: 200,
      text: async () =>
        JSON.stringify({
          mensagem: 'Sucesso',
          questoes: [],
        }),
    });

    const resultado = await requisicao('/api/questoes', { auth: false });

    expect(resultado.mensagem).toBe('Sucesso');
    expect(global.fetch).toHaveBeenCalledWith(
      'https://api.example.test/api/questoes',
      expect.any(Object),
    );
  });

  test('Deve enviar as credenciais esperadas pela rota de login', async () => {
    global.fetch.mockResolvedValue({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({ token: 'token_teste' }),
    });

    await login('teste@email.com', 'senha_teste');

    expect(global.fetch).toHaveBeenCalledWith(
      'https://api.example.test/api/auth/login',
      expect.objectContaining({
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'teste@email.com',
          password: 'senha_teste',
        }),
      }),
    );
  });

  test('Deve enviar o token de autenticação', async () => {
    jest.spyOn(require('../lib/session-storage'), 'getSession').mockResolvedValue('token_teste');

    global.fetch.mockResolvedValue({
      ok: true,
      status: 200,
      text: async () =>
        JSON.stringify({
          questoes: [],
        }),
    });

    await requisicao('/api/questoes');

    expect(global.fetch).toHaveBeenCalledWith(
      'https://api.example.test/api/questoes',
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: 'Bearer token_teste',
        }),
      }),
    );
  });

  test('Deve identificar erro HTTP', async () => {
    global.fetch.mockResolvedValue({
      ok: false,
      status: 500,
      text: async () =>
        JSON.stringify({
          message: 'Erro interno do servidor',
        }),
    });

    await expect(requisicao('/api/questoes', { auth: false })).rejects.toThrow(
      'Erro interno do servidor',
    );
  });

  test('Deve informar quando a rota da API não existe', async () => {
    global.fetch.mockResolvedValue({
      ok: false,
      status: 404,
      text: async () => '<html>Not found</html>',
    });

    await expect(requisicao('/api/auth/login', { auth: false })).rejects.toThrow(
      'Rota não encontrada. Verifique o endereço da API.',
    );
  });

  test('Deve classificar erros HTTP de autenticação e do servidor', async () => {
    global.fetch.mockResolvedValue({
      ok: false,
      status: 401,
      text: async () => '',
    });

    await expect(requisicao('/api/auth/login', { auth: false })).rejects.toThrow(
      'E-mail ou senha incorretos ou autenticação recusada.',
    );

    global.fetch.mockResolvedValue({
      ok: false,
      status: 500,
      text: async () => '',
    });

    await expect(requisicao('/api/auth/login', { auth: false })).rejects.toThrow(
      'Erro interno do servidor (HTTP 500).',
    );
  });

  test('Deve encerrar requisições que excedem o tempo limite', async () => {
    jest.useFakeTimers();
    global.fetch.mockImplementation(
      (_url, { signal }) =>
        new Promise((_resolve, reject) => {
          signal.addEventListener(
            'abort',
            () => {
              const error = new Error('Aborted');
              error.name = 'AbortError';
              reject(error);
            },
            { once: true },
          );
        }),
    );

    try {
      const request = requisicao('/api/questoes', { auth: false });
      const requestAssertion = expect(request).rejects.toThrow(
        'A API demorou demais para responder.',
      );
      await jest.advanceTimersByTimeAsync(15_000);
      await requestAssertion;
    } finally {
      jest.useRealTimers();
    }
  });
});
