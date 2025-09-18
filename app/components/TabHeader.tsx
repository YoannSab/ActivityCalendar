import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { COLORS } from '../../constants/Colors';
import { useUser } from '../../contexts/UserContext';

interface TabHeaderProps {
  title: string;
  rightIconName?: string;
  onRightIconPress?: () => void;
  notificationCount?: number;
}

export default function TabHeader({ title, rightIconName, onRightIconPress, notificationCount }: TabHeaderProps) {
  const { currentUser, logout } = useUser();

  const handleLogout = () => {
    Alert.alert(
      'Déconnexion',
      'Êtes-vous sûr de vouloir vous déconnecter ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Déconnecter',
          style: 'destructive',
          onPress: logout
        }
      ]
    );
  };

  return (
    <View style={styles.header}>
      {/* Section gauche - Utilisateur et déconnexion */}
      <TouchableOpacity onPress={handleLogout} style={styles.leftSection}>
        <MaterialCommunityIcons name="account-circle" size={28} color={COLORS.primary} />
        <Text style={styles.userName}>{currentUser?.name}</Text>
      </TouchableOpacity>

      {/* Section milieu - Titre */}
      <View style={styles.centerSection}>
        <Text style={styles.headerTitle}>{title}</Text>
      </View>

      {/* Section droite - Icône */}
      <View style={styles.rightSection}>
        {rightIconName && (
          <TouchableOpacity 
            style={styles.rightButton} 
            onPress={onRightIconPress}
          >
            <MaterialCommunityIcons name={rightIconName as any} size={24} color={COLORS.text} />
            {notificationCount !== undefined && notificationCount > 0 && (
              <View style={styles.notificationBadge}>
                <Text style={styles.notificationText}>{notificationCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    minHeight: 60,
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  centerSection: {
    flex: 1,
    alignItems: 'center',
  },
  rightSection: {
    flex: 1,
    alignItems: 'flex-end',
  },
  userName: {
    fontSize: 14,
    color: COLORS.primary,
    marginLeft: 8,
    fontWeight: '600',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
    textAlign: 'center',
  },
  rightButton: {
    position: 'relative',
    padding: 8,
  },
  notificationBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: COLORS.danger,
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notificationText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: 'bold',
  },
});
