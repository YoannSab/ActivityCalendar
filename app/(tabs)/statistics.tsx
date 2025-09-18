import React, { useState, useEffect, useCallback } from "react";
import { View, Text, StyleSheet, ScrollView, RefreshControl } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { COLORS } from "../../constants/Colors";
import { ActivityCategory, ActivityCategoryLabels, ActivityCategoryIcons, ActivityStatus } from "../../data/types";
import { dataStore } from "../../data/dataService";
import TabHeader from "../components/TabHeader";

interface StatCard {
    title: string;
    value: string | number;
    icon: string;
    color: string;
}

interface CategoryStat {
    category: ActivityCategory;
    count: number;
    percentage: number;
}

export default function StatisticsScreen() {
    const [stats, setStats] = useState<any>(null);
    const [isRefreshing, setIsRefreshing] = useState(false);

    const loadStatistics = useCallback(async () => {
        try {
            const statistics = await dataStore.getStatistics();
            setStats(statistics);
        } catch (error) {
            console.error('Erreur lors du chargement des statistiques:', error);
        }
    }, []);

    useEffect(() => {
        loadStatistics();
    }, [loadStatistics]);

    const onRefresh = useCallback(async () => {
        setIsRefreshing(true);
        await loadStatistics();
        setIsRefreshing(false);
    }, [loadStatistics]);

    if (!stats) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.loadingContainer}>
                    <MaterialCommunityIcons name="loading" size={48} color={COLORS.muted} />
                    <Text style={styles.loadingText}>Chargement des statistiques...</Text>
                </View>
            </SafeAreaView>
        );
    }

    const mainStats: StatCard[] = [
        {
            title: 'Total Activités',
            value: stats.totalActivities,
            icon: 'calendar-multiple',
            color: COLORS.primary,
        },
        {
            title: 'En Attente',
            value: stats.pendingActivities,
            icon: 'clock-outline',
            color: COLORS.warning,
        },
        {
            title: 'Acceptées',
            value: stats.acceptedActivities,
            icon: 'check-circle',
            color: COLORS.success,
        },
        {
            title: 'Terminées',
            value: stats.doneActivities || 0,
            icon: 'check-all',
            color: COLORS.primary,
        },
        {
            title: 'Rejetées',
            value: stats.rejectedActivities,
            icon: 'close-circle',
            color: COLORS.danger,
        },
        {
            title: 'Annulées',
            value: stats.cancelledActivities || 0,
            icon: 'cancel',
            color: COLORS.muted,
        },
    ];

    const getCategoryStats = (): CategoryStat[] => {
        const total = stats.totalActivities;
        if (total === 0) return [];

        return Object.entries(stats.categoryStats)
            .map(([category, count]) => ({
                category: category as ActivityCategory,
                count: count as number,
                percentage: Math.round(((count as number) / total) * 100),
            }))
            .filter(stat => stat.count > 0)
            .sort((a, b) => b.count - a.count);
    };

    const getAcceptanceRate = () => {
        if (stats.totalActivities === 0) return 0;
        return Math.round((stats.acceptedActivities / stats.totalActivities) * 100);
    };

    const getCompletionRate = () => {
        if (stats.totalActivities === 0) return 0;
        return Math.round(((stats.doneActivities || 0) / stats.totalActivities) * 100);
    };

    const getPendingRate = () => {
        if (stats.totalActivities === 0) return 0;
        return Math.round((stats.pendingActivities / stats.totalActivities) * 100);
    };

    const renderStatCard = (stat: StatCard) => (
        <View key={stat.title} style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: stat.color + '20' }]}>
                <MaterialCommunityIcons 
                    name={stat.icon as any} 
                    size={24} 
                    color={stat.color} 
                />
            </View>
            <View style={styles.statContent}>
                <Text style={styles.statValue}>{stat.value}</Text>
                <Text style={styles.statTitle}>{stat.title}</Text>
            </View>
        </View>
    );

    const renderCategoryItem = (stat: CategoryStat) => (
        <View key={stat.category} style={styles.categoryItem}>
            <View style={styles.categoryLeft}>
                <View style={styles.categoryIcon}>
                    <MaterialCommunityIcons
                        name={ActivityCategoryIcons[stat.category] as any}
                        size={20}
                        color={COLORS.primary}
                    />
                </View>
                <Text style={styles.categoryName}>
                    {ActivityCategoryLabels[stat.category]}
                </Text>
            </View>
            <View style={styles.categoryRight}>
                <Text style={styles.categoryCount}>{stat.count}</Text>
                <View style={styles.categoryBar}>
                    <View 
                        style={[
                            styles.categoryBarFill, 
                            { width: `${stat.percentage}%` }
                        ]} 
                    />
                </View>
                <Text style={styles.categoryPercentage}>{stat.percentage}%</Text>
            </View>
        </View>
    );

    const renderHeader = () => (
        <TabHeader 
            title="Statistiques"
            rightIconName="chart-bar"
        />
    );

    const renderMainStats = () => (
        <View style={styles.section}>
            <Text style={styles.sectionTitle}>Vue d'ensemble</Text>
            <View style={styles.statsGrid}>
                {mainStats.map(renderStatCard)}
            </View>
        </View>
    );

    const renderStatusRates = () => (
        <View style={styles.section}>
            <Text style={styles.sectionTitle}>Répartition par statut</Text>
            <View style={styles.ratesContainer}>
                <View style={styles.rateItem}>
                    <Text style={[styles.rateValue, { color: COLORS.success }]}>{getAcceptanceRate()}%</Text>
                    <Text style={styles.rateLabel}>Taux d'acceptation</Text>
                    <View style={styles.progressBar}>
                        <View 
                            style={[
                                styles.progressFill, 
                                { 
                                    width: `${getAcceptanceRate()}%`,
                                    backgroundColor: COLORS.success
                                }
                            ]} 
                        />
                    </View>
                </View>
                
                <View style={styles.rateItem}>
                    <Text style={[styles.rateValue, { color: COLORS.primary }]}>{getCompletionRate()}%</Text>
                    <Text style={styles.rateLabel}>Taux de réalisation</Text>
                    <View style={styles.progressBar}>
                        <View 
                            style={[
                                styles.progressFill, 
                                { 
                                    width: `${getCompletionRate()}%`,
                                    backgroundColor: COLORS.primary
                                }
                            ]} 
                        />
                    </View>
                </View>
                
                <View style={styles.rateItem}>
                    <Text style={[styles.rateValue, { color: COLORS.warning }]}>{getPendingRate()}%</Text>
                    <Text style={styles.rateLabel}>En attente</Text>
                    <View style={styles.progressBar}>
                        <View 
                            style={[
                                styles.progressFill, 
                                { 
                                    width: `${getPendingRate()}%`,
                                    backgroundColor: COLORS.warning
                                }
                            ]} 
                        />
                    </View>
                </View>
            </View>
        </View>
    );

    const renderCategoryStats = () => {
        const categoryStats = getCategoryStats();
        
        if (categoryStats.length === 0) {
            return (
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Répartition par catégorie</Text>
                    <View style={styles.emptyState}>
                        <MaterialCommunityIcons name="chart-pie" size={48} color={COLORS.muted} />
                        <Text style={styles.emptyText}>Aucune donnée disponible</Text>
                    </View>
                </View>
            );
        }

        return (
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Répartition par catégorie</Text>
                <View style={styles.categoryList}>
                    {categoryStats.map(renderCategoryItem)}
                </View>
            </View>
        );
    };

    const renderMonthlyStats = () => {
        if (!stats.monthlyStats || Object.keys(stats.monthlyStats).length === 0) {
            return null;
        }

        const months = Object.entries(stats.monthlyStats).sort(([a], [b]) => a.localeCompare(b));
        
        return (
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Activités par mois</Text>
                <View style={styles.monthlyList}>
                    {months.map(([month, count]) => {
                        const monthName = new Date(month + '-01').toLocaleDateString('fr-FR', { 
                            year: 'numeric', 
                            month: 'long' 
                        });
                        const percentage = Math.round(((count as number) / stats.totalActivities) * 100);
                        
                        return (
                            <View key={month} style={styles.monthlyItem}>
                                <Text style={styles.monthlyName}>{monthName}</Text>
                                <View style={styles.monthlyRight}>
                                    <Text style={styles.monthlyCount}>{count as number}</Text>
                                    <View style={styles.monthlyBar}>
                                        <View 
                                            style={[
                                                styles.monthlyBarFill, 
                                                { width: `${percentage}%` }
                                            ]} 
                                        />
                                    </View>
                                    <Text style={styles.monthlyPercentage}>{percentage}%</Text>
                                </View>
                            </View>
                        );
                    })}
                </View>
            </View>
        );
    };

    return (
        <View style={styles.container}>
            {renderHeader()}
            <ScrollView 
                style={styles.content}
                refreshControl={
                    <RefreshControl
                        refreshing={isRefreshing}
                        onRefresh={onRefresh}
                        colors={[COLORS.primary]}
                    />
                }
                showsVerticalScrollIndicator={false}
            >
                {renderMainStats()}
                {renderStatusRates()}
                {renderCategoryStats()}
                {renderMonthlyStats()}
                <View style={styles.bottomPadding} />
            </ScrollView>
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
    },
    loadingText: {
        fontSize: 16,
        color: COLORS.muted,
        marginTop: 16,
    },
    content: {
        flex: 1,
    },
    section: {
        backgroundColor: COLORS.white,
        marginHorizontal: 16,
        marginTop: 16,
        borderRadius: 12,
        padding: 16,
        shadowColor: COLORS.black,
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.1,
        shadowRadius: 3.84,
        elevation: 5,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.text,
        marginBottom: 16,
    },
    statsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
    },
    statCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.light,
        padding: 12,
        borderRadius: 8,
        flex: 1,
        minWidth: '45%',
    },
    statIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    statContent: {
        flex: 1,
    },
    statValue: {
        fontSize: 20,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    statTitle: {
        fontSize: 12,
        color: COLORS.muted,
        marginTop: 2,
    },
    ratesContainer: {
        gap: 16,
    },
    rateItem: {
        alignItems: 'center',
    },
    rateValue: {
        fontSize: 32,
        fontWeight: 'bold',
        color: COLORS.primary,
    },
    rateLabel: {
        fontSize: 14,
        color: COLORS.muted,
        marginTop: 4,
        marginBottom: 8,
    },
    progressBar: {
        width: '100%',
        height: 8,
        backgroundColor: COLORS.light,
        borderRadius: 4,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        borderRadius: 4,
    },
    categoryList: {
        gap: 12,
    },
    categoryItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 8,
    },
    categoryLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    categoryIcon: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: COLORS.primary + '20',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    categoryName: {
        fontSize: 14,
        color: COLORS.text,
        flex: 1,
    },
    categoryRight: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    categoryCount: {
        fontSize: 14,
        fontWeight: '600',
        color: COLORS.text,
        minWidth: 24,
        textAlign: 'center',
    },
    categoryBar: {
        width: 60,
        height: 6,
        backgroundColor: COLORS.light,
        borderRadius: 3,
        overflow: 'hidden',
    },
    categoryBarFill: {
        height: '100%',
        backgroundColor: COLORS.primary,
        borderRadius: 3,
    },
    categoryPercentage: {
        fontSize: 12,
        color: COLORS.muted,
        minWidth: 32,
        textAlign: 'right',
    },
    emptyState: {
        alignItems: 'center',
        paddingVertical: 40,
    },
    emptyText: {
        fontSize: 16,
        color: COLORS.muted,
        marginTop: 16,
    },
    monthlyList: {
        gap: 12,
    },
    monthlyItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 8,
    },
    monthlyName: {
        fontSize: 14,
        color: COLORS.text,
        flex: 1,
        textTransform: 'capitalize',
    },
    monthlyRight: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    monthlyCount: {
        fontSize: 14,
        fontWeight: '600',
        color: COLORS.text,
        minWidth: 24,
        textAlign: 'center',
    },
    monthlyBar: {
        width: 60,
        height: 6,
        backgroundColor: COLORS.light,
        borderRadius: 3,
        overflow: 'hidden',
    },
    monthlyBarFill: {
        height: '100%',
        backgroundColor: COLORS.primary,
        borderRadius: 3,
    },
    monthlyPercentage: {
        fontSize: 12,
        color: COLORS.muted,
        minWidth: 32,
        textAlign: 'right',
    },
    bottomPadding: {
        height: 20,
    },
});