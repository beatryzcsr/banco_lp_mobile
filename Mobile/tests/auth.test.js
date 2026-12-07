import React from "react";
import TestRenderer, { act } from "react-test-renderer";
import { AuthProvider, useAuth } from "../src/context/AuthContext";
import { ApiError, request } from "../src/services/api";
import * as SessionStorage from "../src/services/sessionStorage";

jest.mock("../src/services/api", () => {
  class ApiError extends Error {
    constructor(message, status) {
      super(message);
      this.status = status;
    }
  }

  return {
    ApiError,
    messageOf: (error) =>
      error instanceof Error ? error.message : "Ocorreu um erro.",
    request: jest.fn(),
  };
});

jest.mock("../src/services/sessionStorage", () => ({
  deleteItemAsync: jest.fn(),
  getItemAsync: jest.fn(),
  setItemAsync: jest.fn(),
}));

let auth;
let renderer;

function AuthConsumer() {
  auth = useAuth();
  return null;
}

async function renderAuthProvider() {
  await act(async () => {
    renderer = TestRenderer.create(
      React.createElement(
        AuthProvider,
        null,
        React.createElement(AuthConsumer),
      ),
    );
  });
}

describe("AuthContext", () => {
  beforeEach(() => {
    jest.resetAllMocks();
    auth = null;
    renderer = null;
    SessionStorage.getItemAsync.mockResolvedValue(null);
    SessionStorage.setItemAsync.mockResolvedValue(undefined);
    SessionStorage.deleteItemAsync.mockResolvedValue(undefined);
    request.mockResolvedValue({});
  });

  afterEach(async () => {
    if (renderer) {
      await act(async () => renderer.unmount());
    }
  });

  test("logs in with a trimmed email and saves the returned token", async () => {
    request.mockResolvedValue({ token: "token-123" });
    await renderAuthProvider();

    await act(async () => {
      await auth.login("  teste@email.com  ", "senha");
    });

    expect(request).toHaveBeenCalledWith("/api/auth/login", {
      method: "POST",
      body: { email: "teste@email.com", password: "senha" },
    });
    expect(SessionStorage.setItemAsync).toHaveBeenCalledWith(
      "hub.jwt",
      "token-123",
    );
    expect(auth.token).toBe("token-123");
  });

  test("rejects login when the API does not return a token", async () => {
    request.mockResolvedValue({ usuario: { email: "teste@email.com" } });
    await renderAuthProvider();

    await expect(auth.login("teste@email.com", "senha")).rejects.toThrow(
      "A API não retornou um token de acesso.",
    );
    expect(SessionStorage.setItemAsync).not.toHaveBeenCalled();
  });

  test("restores a saved session after validating its token", async () => {
    SessionStorage.getItemAsync.mockResolvedValue("token-salvo");
    request.mockResolvedValue({ usuario: { email: "teste@email.com" } });

    await renderAuthProvider();

    expect(request).toHaveBeenCalledWith("/api/auth/sessao", {
      token: "token-salvo",
    });
    expect(auth.token).toBe("token-salvo");
    expect(auth.loading).toBe(false);
  });

  test("deletes an expired saved session after a 401 response", async () => {
    SessionStorage.getItemAsync.mockResolvedValue("token-expirado");
    request.mockRejectedValue(new ApiError("Sessão expirada", 401));

    await renderAuthProvider();

    expect(SessionStorage.deleteItemAsync).toHaveBeenCalledWith("hub.jwt");
    expect(auth.token).toBe(null);
    expect(auth.loading).toBe(false);
  });

  test("logs out and deletes the saved token", async () => {
    await renderAuthProvider();

    await act(async () => {
      await auth.logout();
    });

    expect(SessionStorage.deleteItemAsync).toHaveBeenCalledWith("hub.jwt");
    expect(auth.token).toBe(null);
  });
});
