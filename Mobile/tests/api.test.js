const originalApiUrl = process.env.EXPO_PUBLIC_API_URL;
const originalFetch = global.fetch;
let api;

function jsonResponse(data, { ok = true, status = 200 } = {}) {
  return {
    ok,
    status,
    json: jest.fn().mockResolvedValue(data),
  };
}

describe("API service", () => {
  beforeEach(() => {
    jest.resetModules();
    process.env.EXPO_PUBLIC_API_URL = " https://api.example.test/// ";
    global.fetch = jest.fn();
    api = require("../src/services/api");
  });

  afterEach(() => {
    jest.useRealTimers();
    if (originalApiUrl === undefined) {
      delete process.env.EXPO_PUBLIC_API_URL;
    } else {
      process.env.EXPO_PUBLIC_API_URL = originalApiUrl;
    }
    global.fetch = originalFetch;
  });

  test("normalizes whitespace and trailing slashes in the API URL", () => {
    expect(api.API_URL).toBe("https://api.example.test");
  });

  test("sends a POST request with JSON body and content type", async () => {
    global.fetch.mockResolvedValue(jsonResponse({ token: "token-test" }));

    await api.request("/api/auth/login", {
      method: "POST",
      body: { email: "test@example.com", password: "password" },
    });

    expect(global.fetch).toHaveBeenCalledWith(
      "https://api.example.test/api/auth/login",
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({
          Accept: "application/json",
          "Content-Type": "application/json",
        }),
        body: JSON.stringify({
          email: "test@example.com",
          password: "password",
        }),
      }),
    );
  });

  test("adds the bearer token when provided", async () => {
    global.fetch.mockResolvedValue(jsonResponse({ questoes: [] }));

    await api.request("/api/questoes", { token: "token-test" });

    expect(global.fetch).toHaveBeenCalledWith(
      "https://api.example.test/api/questoes",
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: "Bearer token-test",
        }),
      }),
    );
  });

  test("returns successful JSON response", async () => {
    const data = { mensagem: "Sucesso", questoes: [] };
    global.fetch.mockResolvedValue(jsonResponse(data));

    await expect(api.request("/api/questoes")).resolves.toEqual(data);
  });

  test("preserves the API error message and status", async () => {
    global.fetch.mockResolvedValue(
      jsonResponse({ mensagem: "Credenciais inválidas" }, { ok: false, status: 401 }),
    );

    await expect(api.request("/api/auth/login")).rejects.toMatchObject({
      message: "Credenciais inválidas",
      status: 401,
    });
  });

  test("maps network TypeErrors to the connection message", async () => {
    global.fetch.mockRejectedValue(new TypeError("Failed to fetch"));

    await expect(api.request("/api/auth/login")).rejects.toThrow(
      "Não foi possível conectar à API. Verifique sua conexão e o endereço do servidor.",
    );
  });

  test("reports an unexpected response when successful response is not JSON", async () => {
    global.fetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: jest.fn().mockRejectedValue(new SyntaxError("Invalid JSON")),
    });

    await expect(api.request("/api/questoes")).rejects.toThrow(
      "O servidor enviou uma resposta inesperada. Tente novamente.",
    );
  });

  test("reports when the API URL is not configured", async () => {
    process.env.EXPO_PUBLIC_API_URL = " ";
    jest.resetModules();
    api = require("../src/services/api");

    await expect(api.request("/api/questoes")).rejects.toThrow(
      "O endereço do serviço não foi configurado para este aplicativo.",
    );
    expect(global.fetch).not.toHaveBeenCalled();
  });

  test("reports a timeout when the request exceeds the limit", async () => {
    jest.useFakeTimers();
    global.fetch.mockImplementation(
      (_url, { signal }) =>
        new Promise((_resolve, reject) => {
          signal.addEventListener(
            "abort",
            () => reject(new Error("Aborted")),
            { once: true },
          );
        }),
    );

    const request = api.request("/api/questoes");
    const assertion = expect(request).rejects.toThrow(
      "O servidor demorou para responder. Tente novamente.",
    );
    await jest.advanceTimersByTimeAsync(20_000);
    await assertion;
  });
});
