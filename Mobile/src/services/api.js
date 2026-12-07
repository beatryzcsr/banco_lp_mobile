// Define o endereço principal da API utilizado pelo aplicativo.
// O endereço é obtido pela variável de ambiente EXPO_PUBLIC_API_URL.
export const API_URL = (process.env.EXPO_PUBLIC_API_URL || "")
  // Remove espaços desnecessários do início e do final do endereço.
  .trim()
  // Remove as barras (/) que estiverem no final do endereço,
  // evitando duplicações ao montar as URLs das requisições.
  .replace(/\/+$/, "");

// Cria uma classe personalizada para representar erros retornados pela API.
export class ApiError extends Error {
  constructor(message, status) {
    // Define a mensagem do erro utilizando a classe Error.
    super(message);

    // Armazena o código HTTP recebido do servidor.
    // Exemplos: 400 (requisição inválida), 401 (não autorizado),
    // 404 (não encontrado) e 500 (erro interno).
    this.status = status;
  }
}

// Função responsável por realizar as requisições HTTP para a API.
// Recebe o caminho da rota e opções opcionais, como método, token e dados.
export async function request(path, options = {}) {

  // Verifica se o endereço da API foi configurado.
  // Caso esteja vazio, interrompe a requisição e apresenta um erro.
  if (!API_URL) {
    throw new Error(
      "O endereço do serviço não foi configurado para este aplicativo.",
    );
  }

  // Cria um controlador para permitir cancelar a requisição.
  const controller = new AbortController();

  // Define uma função que cancela a requisição.
  const abort = () => controller.abort();

  // Se a requisição receber um sinal externo, adiciona um evento
  // para que seu cancelamento também interrompa a comunicação com a API.
  options.signal?.addEventListener("abort", abort, { once: true });

  // Verifica se o sinal externo já foi cancelado antes da requisição.
  if (options.signal?.aborted) controller.abort();

  // Define um limite de 20 segundos para a resposta do servidor.
  // Se esse tempo for ultrapassado, a requisição será cancelada.
  const timeout = setTimeout(abort, 20000);

  try {
    // Realiza a comunicação com o servidor utilizando fetch.
    const response = await fetch(`${API_URL}${path}`, {

      // Define o método HTTP.
      // Caso nenhum método seja informado, utiliza GET.
      method: options.method || "GET",

      // Associa o controlador à requisição para permitir seu cancelamento.
      signal: controller.signal,

      // Define os cabeçalhos enviados ao servidor.
      headers: {
        // Informa que o aplicativo espera receber dados no formato JSON.
        Accept: "application/json",

        // Informa que o conteúdo enviado será JSON,
        // mas somente quando houver dados no corpo da requisição.
        ...(options.body ? { "Content-Type": "application/json" } : {}),

        // Envia o token de autenticação no cabeçalho Authorization,
        // caso ele tenha sido informado.
        ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
      },

      // Converte os dados enviados no corpo da requisição para JSON.
      // Essa configuração é utilizada quando existe um body.
      ...(options.body ? { body: JSON.stringify(options.body) } : {}),
    });

    // Tenta interpretar a resposta do servidor como JSON.
    // Caso não seja possível, atribui null à variável data.
    const data = await response.json().catch(() => null);

    // Verifica se a resposta HTTP indica algum erro.
    if (!response.ok)
      throw new ApiError(
        // Utiliza a mensagem enviada pela API, se disponível.
        // Caso contrário, apresenta uma mensagem padrão.
        data?.mensagem || "Não foi possível concluir a solicitação.",

        // Armazena o código HTTP da resposta.
        response.status,
      );

    // Verifica se o servidor retornou uma resposta válida em JSON.
    if (data === null)
      throw new Error(
        "O servidor enviou uma resposta inesperada. Tente novamente.",
      );

    // Retorna os dados recebidos para o componente que realizou a requisição.
    return data;

  } catch (error) {

    // Se o cancelamento tiver sido solicitado externamente,
    // mantém o erro original para que o componente responsável possa tratá-lo.
    if (options.signal?.aborted) throw error;

    // Se o erro já for um ApiError, mantém sua mensagem e seu código HTTP.
    if (error instanceof ApiError) throw error;

    // Verifica se a requisição foi cancelada pelo limite de tempo de 20 segundos.
    if (controller.signal.aborted)
      throw new Error("O servidor demorou para responder. Tente novamente.");

    // Identifica erros de conexão, como falha ao alcançar o servidor.
    if (error instanceof TypeError)
      throw new Error(
        "Não foi possível conectar à API. Verifique sua conexão e o endereço do servidor.",
      );

    // Caso seja outro tipo de erro, repassa o erro original.
    throw error;

  } finally {

    // Limpa o temporizador para evitar que ele continue ativo após a requisição.
    clearTimeout(timeout);

    // Remove o evento de cancelamento externo para liberar recursos.
    options.signal?.removeEventListener("abort", abort);
  }
}

// Função responsável por montar o endereço de imagens armazenadas no servidor.
export function imageUrl(path) {

  // Verifica se o caminho recebido já é uma URL completa (HTTP ou HTTPS).
  // Se for, retorna o próprio endereço sem modificações.
  if (/^https?:\/\//i.test(path)) return path;

  // Caso seja apenas o nome ou caminho de um arquivo,
  // monta a URL utilizando a pasta /assets/ do servidor.
  return `${API_URL}/assets/${encodeURIComponent(path.replace(/\\/g, "/").split("/").pop() || "")}`;
}

// Função responsável por transformar erros em mensagens de texto.
export function messageOf(error) {

  // Se o valor recebido for um erro válido, retorna sua mensagem.
  return error instanceof Error
    ? error.message

    // Caso contrário, apresenta uma mensagem genérica.
    : "Ocorreu um erro. Tente novamente.";
}