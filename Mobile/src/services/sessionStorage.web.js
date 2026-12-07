// No navegador, o Expo SecureStore não está disponível.
// O token tem duração limitada pela API e é removido ao sair.
export async function getItemAsync(key) {
  return globalThis.localStorage.getItem(key);
}
export async function setItemAsync(key, value) {
  globalThis.localStorage.setItem(key, value);
}
export async function deleteItemAsync(key) {
  globalThis.localStorage.removeItem(key);
}
