// Importa o Stack do Expo Router, responsável pela navegação entre telas.
import { Stack } from "expo-router";

// Define o layout de navegação das páginas.
export default function PagesLayout() {
  return <Stack screenOptions={{ 
    headerShown: false, // Oculta o cabeçalho padrão das telas.
    animation: "none"  // Desativa as animações durante a navegação.
  }} />;
}
