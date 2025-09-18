import React from 'react';
import { View, StyleSheet, Text, TouchableOpacity } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { COLORS } from '../../constants/Colors';
import { Idea, ActivityCategoryLabels, ActivityCategoryIcons } from '../../data/types';

interface IdeaItemProps {
    idea: Idea;
    onPress: (idea: Idea) => void;
}

export default function IdeaItem({ idea, onPress }: IdeaItemProps) {
    return (
        <TouchableOpacity style={styles.container} onPress={() => onPress(idea)}>
            <View style={styles.iconContainer}>
                <MaterialCommunityIcons
                    name={ActivityCategoryIcons[idea.category] as any}
                    size={24}
                    color={COLORS.primary}
                />
            </View>
            
            <View style={styles.content}>
                <Text style={styles.title} numberOfLines={1}>
                    {idea.title}
                </Text>
                
                <Text style={styles.category}>
                    {ActivityCategoryLabels[idea.category]}
                </Text>
                
                {idea.comment && (
                    <Text style={styles.comment} numberOfLines={2}>
                        {idea.comment}
                    </Text>
                )}
                
                <Text style={styles.createdBy}>
                    Créé par {idea.createdBy === 'charline' ? 'Charline' : 'Yoann'}
                </Text>
            </View>
            
            <MaterialCommunityIcons
                name="chevron-right"
                size={20}
                color={COLORS.muted}
            />
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: COLORS.white,
        marginHorizontal: 16,
        marginVertical: 4,
        borderRadius: 12,
        padding: 16,
        flexDirection: 'row',
        alignItems: 'center',
        shadowColor: COLORS.black,
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.1,
        shadowRadius: 3.84,
        elevation: 5,
    },
    iconContainer: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: COLORS.light,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    content: {
        flex: 1,
    },
    title: {
        fontSize: 16,
        fontWeight: '600',
        color: COLORS.text,
        marginBottom: 4,
    },
    category: {
        fontSize: 12,
        color: COLORS.primary,
        fontWeight: '500',
        marginBottom: 4,
    },
    comment: {
        fontSize: 14,
        color: COLORS.muted,
        marginBottom: 4,
    },
    createdBy: {
        fontSize: 12,
        color: COLORS.muted,
        fontStyle: 'italic',
    },
});
