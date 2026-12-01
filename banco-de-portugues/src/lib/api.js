
import { getSession } from './session-storage';

// URL principal do backend publicado na Vercel
const configuredApiUrl = process.env.EXPO_PUBLIC_API_URL
  ?.trim()
  .replace(/\/+$/, '');

export const API_BASE_URL =
  configuredApiUrl || 'https://banco-de-portugues.vercel.app';

const REQUEST_TIMEOUT_MS = 15000;

// Verifica se o valor recebido é um objeto válido
function isRecord(value) {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value)
  );
}

// Obtém mensagens de erro retornadas pelo backend
function readMessage(value) {
  if (!isRecord(value)) return null;

  if (typeof value.mensagem === 'string') {
    return value.mensagem;
  }

  if (typeof value.message === 'string') {
    return value.message;
  }

  return null;
}

// Monta a URL da API SEM acrescentar /api automaticamente
function getApiUrl(path) {
  if (!API_BASE_URL) {
    throw new Error(
      'Configure EXPO_PUBLIC_API_URL com a URL HTTPS publicada da API.'
    );
  }

  const normalizedPath = path.startsWith('/')
    ? path
    : `/${path}`;

  return `${API_BASE_URL}${normalizedPath}`;
}

// Trata os erros HTTP
function getHttpErrorMessage(status, body) {
  const message = readMessage(body);

  if (message) return message;

  if (status === 401) {
    return 'E-mail ou senha incorretos ou autenticação recusada.';
  }

  if (status === 404) {
    return 'Rota não encontrada. Verifique o endereço da API.';
  }

  if (status === 405) {
    return 'Método não permitido pela rota da API.';
  }

  if (status >= 500) {
    return `Erro interno do servidor (HTTP ${status}).`;
  }

  return `A API respondeu com erro HTTP ${status}.`;
}

// Realiza requisições autenticadas ou não autenticadas
export async function requisicao(path, init = {}) {
  const {
    auth = true,
    headers: initHeaders,
    ...requestInit
  } = init;

  const headers = {};

  if (
    typeof Headers !== 'undefined' &&
    initHeaders instanceof Headers
  ) {
    initHeaders.forEach((value, key) => {
      headers[key] = value;
    });
  } else if (Array.isArray(initHeaders)) {
    for (const [key, value] of initHeaders) {
      headers[key] = value;
    }
  } else if (initHeaders) {
    Object.assign(headers, initHeaders);
  }

  if (auth) {
    const token = await getSession();

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  return request(path, {
    ...requestInit,
    headers,
  });
}

// Executa a requisição HTTP
async function request(path, init = {}) {
  let response;
  let responseText;
  let timedOut = false;

  const controller = new AbortController();
  const callerSignal = init.signal;

  const abortFromCaller = () => controller.abort();

  if (callerSignal?.aborted) {
    controller.abort();
  } else {
    callerSignal?.addEventListener(
      'abort',
      abortFromCaller,
      { once: true }
    );
  }

  const timeout = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, REQUEST_TIMEOUT_MS);

  try {
    const url = getApiUrl(path);

    console.log('URL DA REQUISIÇÃO:', url);

    response = await fetch(url, {
      ...init,
      signal: controller.signal,
    });

    responseText = await response.text();

  } catch (error) {
    if (timedOut) {
      throw new Error(
        'A API demorou demais para responder. Tente novamente.'
      );
    }

    if (error instanceof Error && error.name === 'AbortError') {
      throw error;
    }

    if (error instanceof TypeError) {
      throw new Error(
        'Não foi possível conectar à API. Verifique sua internet e o endereço do backend.'
      );
    }

    throw error;

  } finally {
    clearTimeout(timeout);

    callerSignal?.removeEventListener(
      'abort',
      abortFromCaller
    );
  }

  let body = null;

  if (responseText) {
    try {
      body = JSON.parse(responseText);

    } catch {
      if (!response.ok) {
        throw new Error(
          getHttpErrorMessage(response.status, null)
        );
      }

      throw new Error(
        'A API retornou um conteúdo inválido. Verifique a resposta do backend.'
      );
    }
  }

  if (!response.ok) {
    throw new Error(
      getHttpErrorMessage(response.status, body)
    );
  }

  return body;
}

// Realiza o login e recebe o token de autenticação
export async function login(email, password) {
  const body = await request('/auth/login', {
    method: 'POST',

    headers: {
      'Content-Type': 'application/json',
    },

    body: JSON.stringify({
      email,
      password,
    }),
  });

  if (
    !isRecord(body) ||
    typeof body.token !== 'string' ||
    body.token.length === 0
  ) {
    throw new Error(
      'A API não retornou um token de acesso válido.'
    );
  }

  return body.token;
}

// Lê valores de texto retornados pelo backend
function readString(record, key) {
  const value = record[key];

  if (value === undefined || value === null) {
    return '';
  }

  if (
    typeof value !== 'string' &&
    typeof value !== 'number'
  ) {
    throw new Error(
      `A API retornou um valor inválido no campo "${key}".`
    );
  }

  return String(value);
}

// Organiza os dados de cada questão
function parseQuestion(value, index) {
  if (!isRecord(value)) {
    throw new Error(
      'A API retornou uma questão em formato inválido.'
    );
  }

  const enunciado = readString(value, 'enunciado');

  if (!enunciado.trim()) {
    throw new Error(
      `A questão ${index + 1} veio sem enunciado.`
    );
  }

  const material =
    readString(value, 'material') ||
    readString(value, 'material_apoio') ||
    readString(value, 'material_de_apoio');

  const id = value.idq;

  return {
    id:
      typeof id === 'string' || typeof id === 'number'
        ? id
        : index,

    enunciado,

    alternativa_a: readString(value, 'alternativa_a'),
    alternativa_b: readString(value, 'alternativa_b'),
    alternativa_c: readString(value, 'alternativa_c'),
    alternativa_d: readString(value, 'alternativa_d'),
    alternativa_e: readString(value, 'alternativa_e'),

    resposta: readString(value, 'resposta'),
    comentario: readString(value, 'comentario'),

    material,
  };
}

// Busca as questões com os filtros selecionados
export async function fetchQuestions(filters = {}, signal) {
  const query = new URLSearchParams();

  if (filters.topic) {
    query.set('nomet', filters.topic);
  }

  if (filters.institution) {
    query.set('instituicao', filters.institution);
  }

  if (filters.difficulty) {
    query.set('nomed', filters.difficulty);
  }

  const queryString = query.toString();

  const suffix = queryString
    ? `?${queryString}`
    : '';

  const body = await requisicao(
    `/questoes${suffix}`,
    { signal }
  );

  if (!Array.isArray(body)) {
    throw new Error(
      'A API de questões retornou um formato inesperado.'
    );
  }

  return body.map(parseQuestion);
}
