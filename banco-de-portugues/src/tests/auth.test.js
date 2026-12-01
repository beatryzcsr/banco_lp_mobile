import { login, logout, obterToken } from '../lib/auth';

import { requisicao } from '../lib/api';
import { clearSession, getSession, saveSession } from '../lib/session-storage';

jest.mock('../lib/api', () => ({
  requisicao: jest.fn(),
}));

jest.mock('../lib/session-storage', () => ({
  clearSession: jest.fn(),
  getSession: jest.fn(),
  saveSession: jest.fn(),
}));

describe('Testes de autenticação', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('Deve realizar login corretamente', async () => {
    requisicao.mockResolvedValue({
      token: 'token_123',
      usuario: {
        email: 'teste@email.com',
      },
    });

    const resultado = await login('teste@email.com', '123456');

    expect(resultado.token).toBe('token_123');
    expect(saveSession).toHaveBeenCalledWith('token_123');
  });

  test('Deve enviar email e senha para a API', async () => {
    requisicao.mockResolvedValue({
      token: 'token_123',
    });

    await login('teste@email.com', '123456');

    expect(requisicao).toHaveBeenCalledWith(
      '/api/auth/login',
      expect.objectContaining({
        method: 'POST',
        auth: false,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'teste@email.com',
          password: '123456',
        }),
      }),
    );
  });

  test('Deve apresentar erro quando não existir token', async () => {
    requisicao.mockResolvedValue({
      usuario: {
        email: 'teste@email.com',
      },
    });

    await expect(login('teste@email.com', '123456')).rejects.toThrow(
      'Token não encontrado na resposta.',
    );
  });

  test('Deve recuperar o token armazenado', async () => {
    getSession.mockResolvedValue('token_123');

    const token = await obterToken();

    expect(token).toBe('token_123');
  });

  test('Deve realizar logout', async () => {
    await logout();

    expect(clearSession).toHaveBeenCalled();
  });

  test('Deve identificar falha no login', async () => {
    requisicao.mockRejectedValue(new Error('Credenciais inválidas'));

    await expect(login('teste@email.com', 'senha_errada')).rejects.toThrow('Credenciais inválidas');
  });
});
