// Importa as funções do React utilizadas para criar e controlar o contexto
// de autenticação e os estados do usuário.
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

// Importa as funções responsáveis por salvar, recuperar e apagar
// os dados da sessão do usuário no armazenamento do dispositivo.
import * as SessionStorage from "../services/sessionStorage";

// Importa o Alert para exibir mensagens de aviso ao usuário.
import { Alert } from "react-native";

// Importa os recursos da API:
// ApiError identifica erros específicos da API;
// messageOf transforma erros em mensagens legíveis;
// request realiza as requisições ao servidor.
import { ApiError, messageOf, request } from "../services/api";

// Define a chave utilizada para identificar o token de autenticação
// salvo no armazenamento do dispositivo.
const TOKEN_KEY = "hub.jwt";

// Cria o contexto de autenticação.
// Ele permite compartilhar informações e funções de login entre os componentes.
const AuthContext = createContext(null);

// Componente responsável por fornecer os dados de autenticação
// para todos os componentes que estiverem dentro dele.
export function AuthProvider({ children }) {
  // Armazena o token de autenticação do usuário.
  // Começa como null, indicando que ainda não há um token carregado.
  const [token, setToken] = useState(null);

  // Controla o carregamento da sessão.
  // Começa como true enquanto o aplicativo verifica se existe uma sessão salva.
  const [loading, setLoading] = useState(true);

  // Armazena possíveis mensagens de erro durante a recuperação da sessão.
  const [error, setError] = useState("");

  // Cria uma função para recuperar e validar a sessão salva do usuário.
  // useCallback evita recriar essa função desnecessariamente.
  const loadSavedSession = useCallback(() => {

    // Busca o token salvo no armazenamento do dispositivo.
    return SessionStorage.getItemAsync(TOKEN_KEY)

      .then(async (saved) => {

        // Verifica se existe um token salvo.
        if (saved) {
          try {
            // Consulta a API para verificar se o token ainda é válido.
            await request("/api/auth/sessao", { token: saved });

            // Se a validação for concluída, atualiza o estado com o token.
            setToken(saved);

          } catch (err) {

            // Verifica se o erro indica que o usuário não está autorizado
            // ou que a sessão expirou (código HTTP 401).
            if (err instanceof ApiError && err.status === 401) {

              // Apaga o token inválido do armazenamento.
              await SessionStorage.deleteItemAsync(TOKEN_KEY);

              // Atualiza o estado para indicar que não há usuário autenticado.
              setToken(null);

            } else {
              // Se for outro tipo de erro, repassa o erro para ser tratado.
              throw err;
            }
          }
        }

        // Limpa qualquer mensagem de erro anterior.
        setError("");
      })

      .catch((err) => {

        // Caso ocorra algum problema ao recuperar ou validar a sessão,
        // armazena uma mensagem explicativa.
        setError(messageOf(err));
      })

      .finally(() => {

        // Finaliza o carregamento independentemente do resultado.
        setLoading(false);
      });

  }, []);

  // Executa a recuperação da sessão automaticamente quando o componente
  // AuthProvider é carregado pela primeira vez.
  useEffect(() => {
    void loadSavedSession();
  }, [loadSavedSession]);

  // Cria a função responsável por tentar recuperar a sessão novamente.
  const restore = useCallback(() => {

    // Ativa o indicador de carregamento.
    setLoading(true);

    // Limpa a mensagem de erro anterior.
    setError("");

    // Executa novamente a verificação da sessão salva.
    return loadSavedSession();

  }, [loadSavedSession]);

  // Cria a função responsável por encerrar a sessão do usuário.
  const logout = useCallback(async () => {

    // Apaga o token salvo no armazenamento do dispositivo.
    await SessionStorage.deleteItemAsync(TOKEN_KEY);

    // Remove o token do estado do aplicativo.
    setToken(null);

    // Limpa possíveis mensagens de erro.
    setError("");

  }, []);

  // Trata erros de autenticação recebidos durante as requisições à API.
  const handleError = useCallback((err) => {

    // Verifica se o erro indica uma sessão inválida ou expirada (HTTP 401).
    if (err instanceof ApiError && err.status === 401) {

      // Remove o token do estado para encerrar a autenticação.
      setToken(null);

      // Tenta apagar o token salvo no dispositivo.
      void SessionStorage.deleteItemAsync(TOKEN_KEY).catch(() => {

        // Caso não consiga apagar o token, informa o usuário.
        Alert.alert(
          "Sessão encerrada",
          "Não foi possível apagar a sessão salva. Entre novamente.",
        );
      });
    }

  }, []);

  // Função responsável por autenticar o usuário utilizando email e senha.
  async function login(email, password) {

    // Envia os dados de login para a API por meio de uma requisição POST.
    // O email é tratado com trim() para remover espaços no início e no final.
    const data = await request("/api/auth/login", {
      method: "POST",
      body: { email: email.trim(), password },
    });

    // Verifica se a API retornou um token válido no formato de texto.
    if (!data.token || typeof data.token !== "string")
      throw new Error("A API não retornou um token de acesso.");

    // Salva o token recebido no armazenamento do dispositivo.
    await SessionStorage.setItemAsync(TOKEN_KEY, data.token);

    // Atualiza o estado com o token para indicar que o usuário está autenticado.
    setToken(data.token);
  }

  // Disponibiliza as informações e funções de autenticação
  // para todos os componentes que utilizam esse contexto.
  return (
    <AuthContext.Provider
      value={{ token, loading, error, login, logout, restore, handleError }}
    >
      {/* Renderiza os componentes filhos dentro do contexto de autenticação. */}
      {children}
    </AuthContext.Provider>
  );
}

// Hook personalizado que permite acessar o contexto de autenticação
// em qualquer componente que esteja dentro do AuthProvider.
export function useAuth() {

  // Recupera os dados disponibilizados pelo AuthContext.
  const value = useContext(AuthContext);

  // Verifica se o contexto está disponível.
  // Caso não esteja, significa que o componente não está dentro do AuthProvider.
  if (!value) throw new Error("AuthProvider não encontrado.");

  // Retorna os dados e as funções de autenticação.
  return value;
}