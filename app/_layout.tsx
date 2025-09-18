import React from "react";
import { Stack } from "expo-router";
import { UserProvider, useUser } from "../contexts/UserContext";
import UserSelectionScreen from "./components/UserSelectionScreen";

function AppContent() {
  const { currentUser, isLoading, setCurrentUser } = useUser();

  const handleUserSelected = (user: any) => {
    setCurrentUser(user);
  };

  if (isLoading) {
    return null; // Ou un écran de chargement
  }

  if (!currentUser) {
    return <UserSelectionScreen onUserSelected={handleUserSelected} />;
  }

  return (
    <Stack>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="index" options={{ headerShown: false }} />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <UserProvider>
      <AppContent />
    </UserProvider>
  );
}
