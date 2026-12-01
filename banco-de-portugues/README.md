# Banco de Português — Mobile

Aplicativo em JavaScript/JSX com React Native e Expo para acesso ao Banco de Questões de Língua Portuguesa.

## Funcionalidades

- Login pelo endpoint `POST /api/auth/login` e sessão JWT persistida no SecureStore do dispositivo.
- Questões de Gramática e Literatura com filtros de matéria, banca e dificuldade.
- Exibição de alternativas, resposta, comentário e material de apoio.
- Navegação por abas e opção para encerrar a sessão.

## Executar

1. Instale as dependências com `npm install`.
2. Copie `.env.example` para `.env` e configure `EXPO_PUBLIC_API_URL` com a URL HTTPS base da API publicada (sem `/api`):

   ```env
   EXPO_PUBLIC_API_URL=https://<dominio-publicado-do-backend>
   ```

   Não use o host do PostgreSQL/Supabase (`DB_HOST`) nem o domínio do site web se ele não servir a API. O aplicativo acrescenta `/api` aos caminhos de autenticação e questões.

3. Inicie o Expo com `npx expo start` e abra no Expo Go ou em um emulador.

Não há URL de API padrão: o endereço de produção conhecido serve a aplicação web, não as rotas Express. Configure uma implantação Vercel do diretório `BackEnd` e use o domínio atribuído a essa implantação.

## API utilizada

- `POST /api/auth/login`, corpo `{ "email": "...", "password": "..." }`, resposta `{ "token": "..." }`.
- `GET /api/questoes?nomet=...&instituicao=...&nomed=...`, resposta em lista de questões.

Não inclua credenciais ou segredos em variáveis `EXPO_PUBLIC_`: elas ficam visíveis no app compilado. O token de sessão no Android/iOS é guardado pelo Expo SecureStore.
