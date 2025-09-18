import React, { useEffect, useState } from 'react';
import { View, StyleSheet, Text, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { COLORS } from '../../constants/Colors';
import { User } from '../../data/types';
import { dataStore } from '../../data/dataService';

interface UserSelectionScreenProps {
    onUserSelected: (user: User) => void;
}

export default function UserSelectionScreen({ onUserSelected }: UserSelectionScreenProps) {
    const [users, setUsers] = useState<User[]>([]);

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                // await dataStore.initialize(); // Assurez-vous que le dataStore est initialisé
                const allUsers = await dataStore.getUsers();
                console.log('Fetched users:', allUsers);
                setUsers(allUsers);
            } catch (error) {
                console.error('Erreur lors du chargement des utilisateurs:', error);
            }
        };
        fetchUsers();
    }, []);

    const handleUserSelect = async (userId: string) => {
        const user = await dataStore.setCurrentUser(userId);
        if (user) {
            onUserSelected(user);
        }
    };

    if (users.length === 0) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.content}>
                    <Text style={styles.title}>Chargement des utilisateurs...</Text>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.content}>
                <Text style={styles.title}>Qui êtes-vous ?</Text>
                <Text style={styles.subtitle}>Sélectionnez votre profil pour continuer</Text>

                <View style={styles.usersContainer}>
                    {users.map((user: User) => (
                        <TouchableOpacity
                            key={user.id}
                            style={[styles.userCard, { borderColor: COLORS.primary }]}
                            onPress={() => handleUserSelect(user.id)}
                        >
                            <FontAwesome
                                name="user-circle"
                                size={80}
                                color={COLORS.primary}
                            />
                            <Text style={[styles.userName, { color: COLORS.text }]}>
                                {user.name}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 32,
    },
    title: {
        fontSize: 32,
        fontWeight: 'bold',
        color: COLORS.text,
        marginBottom: 16,
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 16,
        color: COLORS.muted,
        marginBottom: 48,
        textAlign: 'center',
    },
    usersContainer: {
        flexDirection: 'row',
        gap: 32,
    },
    userCard: {
        backgroundColor: COLORS.white,
        borderRadius: 16,
        padding: 32,
        alignItems: 'center',
        borderWidth: 2,
        shadowColor: COLORS.black,
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 5,
    },
    userName: {
        fontSize: 20,
        fontWeight: '600',
        marginTop: 16,
    },
});
