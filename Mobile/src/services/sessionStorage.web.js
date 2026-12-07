// No navegador, o Expo SecureStore não está disponível.
// Por isso, é utilizado o localStorage para armazenar os dados da sessão.
// O token tem duração limitada pela API e é removido ao sair.

// Função responsável por recuperar um dado armazenado no navegador.
export async function getItemAsync(key) {

  // Busca o valor associado à chave informada no localStorage.
  return globalThis.localStorage.getItem(key);
}

// Função responsável por salvar um dado no armazenamento do navegador.
export async function setItemAsync(key, value) {

  // Armazena o valor utilizando a chave e o conteúdo recebidos.
  globalThis.localStorage.setItem(key, value);
}

// Função responsável por excluir um dado do armazenamento do navegador.
export async function deleteItemAsync(key) {

  // Remove o item associado à chave informada.
  globalThis.localStorage.removeItem(key);
}