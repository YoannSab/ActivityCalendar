import React, { useState, useEffect, useCallback } from "react";
import { View, StyleSheet, Text, FlatList, TouchableOpacity, Alert, RefreshControl, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { COLORS } from "../../constants/Colors";
import { Idea } from "../../data/types";
import { dataStore } from "../../data/dataService";
import AddIdeaModal from "../components/AddIdeaModal";
import EditIdeaModal from "../components/EditIdeaModal";
import IdeaItem from "../components/IdeaItem";
import TabHeader from "../components/TabHeader";

export default function IdeasScreen() {
    const [ideas, setIdeas] = useState<Idea[]>([]);
    const [isAddModalVisible, setIsAddModalVisible] = useState(false);
    const [isEditModalVisible, setIsEditModalVisible] = useState(false);
    const [selectedIdea, setSelectedIdea] = useState<Idea | null>(null);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    const loadIdeas = useCallback(async () => {
        try {
            const allIdeas = await dataStore.getIdeas();
            setIdeas(allIdeas);
        } catch (error) {
            console.error('Erreur lors du chargement des idées:', error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        loadIdeas();
    }, [loadIdeas]);

    const onRefresh = useCallback(async () => {
        setIsRefreshing(true);
        await loadIdeas();
        setIsRefreshing(false);
    }, [loadIdeas]);

    const handleIdeaPress = (idea: Idea) => {
        Alert.alert(
            idea.title,
            idea.comment || 'Aucune description',
            [
                { text: 'Fermer', style: 'cancel' },
                { text: 'Modifier', onPress: () => handleEditIdea(idea) },
                { text: 'Supprimer', style: 'destructive', onPress: () => handleDeleteIdea(idea.id) }
            ]
        );
    };

    const handleEditIdea = (idea: Idea) => {
        setSelectedIdea(idea);
        setIsEditModalVisible(true);
    };

    const handleDeleteIdea = async (ideaId: string) => {
        Alert.alert(
            'Supprimer l\'idée',
            'Êtes-vous sûr de vouloir supprimer cette idée ?',
            [
                { text: 'Annuler', style: 'cancel' },
                {
                    text: 'Supprimer',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await dataStore.deleteIdea(ideaId);
                            loadIdeas();
                        } catch (error) {
                            console.error('Erreur lors de la suppression:', error);
                        }
                    }
                }
            ]
        );
    };

    const handleIdeaUpdated = useCallback(() => {
        loadIdeas();
        setIsEditModalVisible(false);
        setSelectedIdea(null);
    }, [loadIdeas]);

    const renderHeader = () => (
        <TabHeader 
            title="Idées"
            rightIconName="lightbulb"
        />
    );

    const renderLoadingState = () => (
        <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={styles.loadingText}>Chargement des idées...</Text>
        </View>
    );

    const renderAddButton = () => (
        <TouchableOpacity
            style={styles.addButton}
            onPress={() => setIsAddModalVisible(true)}
        >
            <MaterialCommunityIcons name="plus" size={24} color={COLORS.white} />
            <Text style={styles.addButtonText}>Ajouter une idée</Text>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            {renderHeader()}
            
            <View style={styles.content}>
                {isLoading ? (
                    renderLoadingState()
                ) : ideas.length === 0 ? (
                    <View style={styles.emptyState}>
                        <View style={styles.emptyIconContainer}>
                            <MaterialCommunityIcons name="lightbulb-outline" size={64} color={COLORS.primary} />
                        </View>
                        <Text style={styles.emptyText}>Votre boîte à idées est vide</Text>
                        <Text style={styles.emptySubtext}>
                            Notez toutes vos idées d'activités ici !{'\n'}
                            Vous pourrez les transformer en activités plus tard.
                        </Text>
                        <TouchableOpacity 
                            style={styles.emptyStateButton}
                            onPress={() => setIsAddModalVisible(true)}
                        >
                            <MaterialCommunityIcons name="plus" size={20} color={COLORS.white} />
                            <Text style={styles.emptyStateButtonText}>Ajouter ma première idée</Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    <FlatList
                        data={ideas}
                        keyExtractor={(item) => item.id}
                        renderItem={({ item }) => (
                            <IdeaItem
                                idea={item}
                                onPress={() => handleIdeaPress(item)}
                            />
                        )}
                        refreshControl={
                            <RefreshControl
                                refreshing={isRefreshing}
                                onRefresh={onRefresh}
                                colors={[COLORS.primary]}
                            />
                        }
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={{ paddingBottom: 100 }}
                    />
                )}
            </View>

            {renderAddButton()}

            <AddIdeaModal
                visible={isAddModalVisible}
                onClose={() => setIsAddModalVisible(false)}
                onIdeaAdded={loadIdeas}
            />

            <EditIdeaModal
                visible={isEditModalVisible}
                idea={selectedIdea}
                onClose={() => {
                    setIsEditModalVisible(false);
                    setSelectedIdea(null);
                }}
                onUpdate={handleIdeaUpdated}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingTop: 100,
    },
    loadingText: {
        fontSize: 16,
        color: COLORS.muted,
        marginTop: 16,
        textAlign: 'center',
    },
    content: {
        flex: 1,
        paddingTop: 16,
    },
    emptyState: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 40,
        paddingVertical: 60,
    },
    emptyIconContainer: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: COLORS.primary + '15',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 24,
    },
    emptyText: {
        fontSize: 22,
        fontWeight: '700',
        color: COLORS.text,
        marginBottom: 12,
        textAlign: 'center',
    },
    emptySubtext: {
        fontSize: 16,
        color: COLORS.muted,
        marginBottom: 32,
        textAlign: 'center',
        lineHeight: 24,
    },
    emptyStateButton: {
        backgroundColor: COLORS.primary,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 24,
        paddingVertical: 14,
        borderRadius: 25,
        shadowColor: COLORS.black,
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.3,
        shadowRadius: 6,
        elevation: 8,
    },
    emptyStateButtonText: {
        color: COLORS.white,
        fontSize: 16,
        fontWeight: '600',
        marginLeft: 8,
    },
    addButton: {
        position: 'absolute',
        bottom: 20,
        left: 20,
        right: 20,
        backgroundColor: COLORS.primary,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 16,
        borderRadius: 12,
        shadowColor: COLORS.black,
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.3,
        shadowRadius: 6,
        elevation: 8,
    },
    addButtonText: {
        color: COLORS.white,
        fontSize: 16,
        fontWeight: '600',
        marginLeft: 8,
    },
});
