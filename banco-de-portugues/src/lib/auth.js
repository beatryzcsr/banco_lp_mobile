import { requisicao } from './api';
import { clearSession, getSession, saveSession } from './session-storage';
export async function login(email, password) {
  const resultado = await requisicao('/api/auth/login', {
    method: 'POST',
    auth: false,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (
    typeof resultado !== 'object' ||
    resultado === null ||
    !('token' in resultado) ||
    typeof resultado.token !== 'string' ||
    resultado.token.length === 0
  ) {
    throw new Error('Token não encontrado na resposta.');
  }
  await saveSession(resultado.token);
  return resultado;
}
export async function obterToken() {
  return getSession();
}
export async function logout() {
  await clearSession();
}
