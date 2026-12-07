export const API_URL = (process.env.EXPO_PUBLIC_API_URL || "")
  .trim()
  .replace(/\/+$/, "");
export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}
export async function request(path, options = {}) {
  if (!API_URL) {
    throw new Error(
      "O endereço do serviço não foi configurado para este aplicativo.",
    );
  }
  const controller = new AbortController();
  const abort = () => controller.abort();
  options.signal?.addEventListener("abort", abort, { once: true });
  if (options.signal?.aborted) controller.abort();
  const timeout = setTimeout(abort, 20000);
  try {
    const response = await fetch(`${API_URL}${path}`, {
      method: options.method || "GET",
      signal: controller.signal,
      headers: {
        Accept: "application/json",
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
      },
      ...(options.body ? { body: JSON.stringify(options.body) } : {}),
    });
    const data = await response.json().catch(() => null);
    if (!response.ok)
      throw new ApiError(
        data?.mensagem || "Não foi possível concluir a solicitação.",
        response.status,
      );
    if (data === null)
      throw new Error(
        "O servidor enviou uma resposta inesperada. Tente novamente.",
      );
    return data;
  } catch (error) {
    if (options.signal?.aborted) throw error;
    if (error instanceof ApiError) throw error;
    if (controller.signal.aborted)
      throw new Error("O servidor demorou para responder. Tente novamente.");
    if (error instanceof TypeError)
      throw new Error(
        "Não foi possível conectar à API. Verifique sua conexão e o endereço do servidor.",
      );
    throw error;
  } finally {
    clearTimeout(timeout);
    options.signal?.removeEventListener("abort", abort);
  }
}
export function imageUrl(path) {
  if (/^https?:\/\//i.test(path)) return path;
  return `${API_URL}/assets/${encodeURIComponent(path.replace(/\\/g, "/").split("/").pop() || "")}`;
}
export function messageOf(error) {
  return error instanceof Error
    ? error.message
    : "Ocorreu um erro. Tente novamente.";
}
