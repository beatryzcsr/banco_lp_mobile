import { Platform } from "react-native";

const configuredUrl = (
  process.env.EXPO_PUBLIC_API_URL || "https://portugues-back.vercel.app"
)
  .trim()
  .replace(/\/+$/, "");
const useLocalWebProxy = __DEV__ && Platform.OS === "web";
export const API_URL = useLocalWebProxy
  ? ""
  : configuredUrl.replace(/\/api$/i, "");
export const API_BASE_URL = API_URL;
export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}
export async function request(path, options = {}) {
  if (!API_URL && !useLocalWebProxy) {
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
    let parsed = null;
    if (typeof response.text === "function") {
      const data = await response.text().catch(() => "");
      if (data) {
        try {
          parsed = JSON.parse(data);
        } catch {
          parsed = null;
        }
      }
    } else if (typeof response.json === "function") {
      try {
        parsed = await response.json();
      } catch {
        parsed = null;
      }
    }
    if (!response.ok)
      throw new ApiError(
        parsed?.mensagem ||
          parsed?.message ||
          parsed?.error ||
          (response.status === 401
            ? "E-mail ou senha incorretos ou autenticação recusada."
            : response.status === 404
              ? "Rota não encontrada. Verifique o endereço da API."
              : response.status >= 500
                ? `Erro interno do servidor (HTTP ${response.status}).`
                : "Não foi possível concluir a solicitação."),
        response.status,
      );
    if (parsed === null)
      throw new Error(
        "O servidor enviou uma resposta inesperada. Tente novamente.",
      );
    return parsed;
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
