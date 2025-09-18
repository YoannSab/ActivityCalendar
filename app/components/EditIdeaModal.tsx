import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Text, TextInput, TouchableOpacity, Modal, ScrollView, Alert } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { COLORS } from '../../constants/Colors';
import { Idea, ActivityCategory, ActivityCategoryLabels, ActivityCategoryIcons } from '../../data/types';
import { dataStore } from '../../data/dataService';

interface EditIdeaModalProps {
    visible: boolean;
    idea: Idea | null;
    onClose: () => void;
    onUpdate: () => void;
}

export default function EditIdeaModal({ visible, idea, onClose, onUpdate }: EditIdeaModalProps) {
    const [title, setTitle] = useState('');
    const [category, setCategory] = useState<ActivityCategory>(ActivityCategory.AUTRES);
    const [comment, setComment] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (idea) {
            setTitle(idea.title);
            setCategory(idea.category);
            setComment(idea.comment || '');
        }
    }, [idea]);

    const resetForm = () => {
        setTitle('');
        setCategory(ActivityCategory.AUTRES);
        setComment('');
    };

    const handleClose = () => {
        resetForm();
        onClose();
    };

    const handleSave = async () => {
        if (!idea) return;

        if (!title.trim()) {
            Alert.alert('Erreur', 'Veuillez saisir un titre pour l\'idée');
            return;
        }

        setIsLoading(true);
        try {
            await dataStore.updateIdea(idea.id, {
                title: title.trim(),
                category,
                comment: comment.trim() || undefined
            });

            onUpdate();
        } catch (error) {
            console.error('Erreur lors de la mise à jour de l\'idée:', error);
            Alert.alert('Erreur', 'Impossible de mettre à jour l\'idée');
        } finally {
            setIsLoading(false);
        }
    };

    if (!idea) return null;

    return (
        <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
            <View style={styles.container}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={handleClose}>
                        <Text style={styles.cancelButton}>Annuler</Text>
                    </TouchableOpacity>
                    <Text style={styles.title}>Modifier l'idée</Text>
                    <TouchableOpacity onPress={handleSave} disabled={isLoading}>
                        <Text style={[styles.saveButton, isLoading && styles.disabledButton]}>
                            Sauvegarder
                        </Text>
                    </TouchableOpacity>
                </View>

                <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                    <View style={styles.section}>
                        <Text style={styles.label}>Titre *</Text>
                        <TextInput
                            style={styles.input}
                            value={title}
                            onChangeText={setTitle}
                            placeholder="Titre de l'idée"
                            placeholderTextColor={COLORS.muted}
                        />
                    </View>

                    <View style={styles.section}>
                        <Text style={styles.label}>Catégorie</Text>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
                            {Object.values(ActivityCategory).map((cat) => (
                                <TouchableOpacity
                                    key={cat}
                                    style={[
                                        styles.categoryItem,
                                        category === cat && styles.categoryItemSelected
                                    ]}
                                    onPress={() => setCategory(cat)}
                                >
                                    <MaterialCommunityIcons
                                        name={ActivityCategoryIcons[cat] as any}
                                        size={28}
                                        color={category === cat ? COLORS.primary : COLORS.text}
                                    />
                                    <Text style={[
                                        styles.categoryText,
                                        category === cat && styles.categoryTextSelected
                                    ]}>
                                        {ActivityCategoryLabels[cat]}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </View>

                    <View style={styles.section}>
                        <Text style={styles.label}>Description</Text>
                        <TextInput
                            style={[styles.input, styles.textArea]}
                            value={comment}
                            onChangeText={setComment}
                            placeholder="Description de l'idée (optionnel)"
                            placeholderTextColor={COLORS.muted}
                            multiline
                            numberOfLines={4}
                            textAlignVertical="top"
                        />
                    </View>
                </ScrollView>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 16,
        backgroundColor: COLORS.white,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    title: {
        fontSize: 18,
        fontWeight: '600',
        color: COLORS.text,
    },
    cancelButton: {
        fontSize: 16,
        color: COLORS.muted,
    },
    saveButton: {
        fontSize: 16,
        fontWeight: '600',
        color: COLORS.primary,
    },
    disabledButton: {
        opacity: 0.5,
    },
    content: {
        flex: 1,
        padding: 16,
    },
    section: {
        marginBottom: 24,
    },
    label: {
        fontSize: 16,
        fontWeight: '600',
        color: COLORS.text,
        marginBottom: 8,
    },
    input: {
        backgroundColor: COLORS.white,
        borderRadius: 8,
        padding: 12,
        fontSize: 16,
        color: COLORS.text,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    textArea: {
        height: 100,
    },
    categoryScroll: {
        marginTop: 8,
    },
    categoryItem: {
        alignItems: 'center',
        padding: 12,
        marginRight: 12,
        borderRadius: 12,
        borderWidth: 2,
        borderColor: COLORS.border,
        backgroundColor: COLORS.white,
        minWidth: 85,
        shadowColor: COLORS.black,
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.1,
        shadowRadius: 3.84,
        elevation: 3,
    },
    categoryItemSelected: {
        borderColor: COLORS.primary,
        backgroundColor: COLORS.primary + '15',
        transform: [{ scale: 1.05 }],
    },
    categoryText: {
        fontSize: 11,
        color: COLORS.text,
        marginTop: 6,
        textAlign: 'center',
        fontWeight: '500',
    },
    categoryTextSelected: {
        color: COLORS.primary,
        fontWeight: '700',
    },
});
