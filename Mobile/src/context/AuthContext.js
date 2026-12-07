import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import * as SessionStorage from "../services/sessionStorage";
import { Alert } from "react-native";
import { ApiError, messageOf, request } from "../services/api";
const TOKEN_KEY = "hub.jwt";
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const loadSavedSession = useCallback(() => {
    return SessionStorage.getItemAsync(TOKEN_KEY)
      .then(async (saved) => {
        if (saved) {
          try {
            await request("/api/auth/sessao", { token: saved });
            setToken(saved);
          } catch (err) {
            if (
              err instanceof ApiError &&
              (err.status === 401 || err.status === 404)
            ) {
              await SessionStorage.deleteItemAsync(TOKEN_KEY);
              setToken(null);
            } else throw err;
          }
        }
        setError("");
      })
      .catch((err) => {
        setError(messageOf(err));
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);
  useEffect(() => {
    void loadSavedSession();
  }, [loadSavedSession]);
  const restore = useCallback(() => {
    setLoading(true);
    setError("");
    return loadSavedSession();
  }, [loadSavedSession]);
  const logout = useCallback(async () => {
    await SessionStorage.deleteItemAsync(TOKEN_KEY);
    setToken(null);
    setError("");
  }, []);
  const handleError = useCallback((err) => {
    if (err instanceof ApiError && err.status === 401) {
      setToken(null);
      void SessionStorage.deleteItemAsync(TOKEN_KEY).catch(() => {
        Alert.alert(
          "Sessão encerrada",
          "Não foi possível apagar a sessão salva. Entre novamente.",
        );
      });
    }
  }, []);
  async function login(email, password) {
    const data = await request("/api/auth/login", {
      method: "POST",
      body: { email: email.trim(), password },
    });
    const accessToken = data?.token || data?.access_token || data?.accessToken;
    if (!accessToken || typeof accessToken !== "string")
      throw new Error("A API não retornou um token de acesso.");
    await SessionStorage.setItemAsync(TOKEN_KEY, accessToken);
    setToken(accessToken);
  }
  return (
    <AuthContext.Provider
      value={{ token, loading, error, login, logout, restore, handleError }}
    >
      {children}
    </AuthContext.Provider>
  );
}
export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("AuthProvider não encontrado.");
  return value;
}
