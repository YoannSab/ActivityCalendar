import React, { useState, useEffect, useCallback } from "react";
import { View, StyleSheet, ScrollView, TouchableOpacity, Text, FlatList, Alert, RefreshControl } from "react-native";
import { Calendar, LocaleConfig } from "react-native-calendars";
import { SafeAreaView } from "react-native-safe-area-context";
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { COLORS } from "../../constants/Colors";
import { Activity, ActivityStatus } from "../../data/types";
import { dataStore } from "../../data/dataService";
import AddActivityModal from "../components/AddActivityModal";
import EditActivityModal from "../components/EditActivityModal";
import NotificationModal from "../components/NotificationModal";
import ActivityItem from "../components/ActivityItem";
import TabHeader from "../components/TabHeader";
import { getStatusLabel, getStatusColor } from "../../utils/activityUtils";

// Configuration française du calendrier
LocaleConfig.locales['fr'] = {
    monthNames: [
        'Janvier',
        'Février',
        'Mars',
        'Avril',
        'Mai',
        'Juin',
        'Juillet',
        'Août',
        'Septembre',
        'Octobre',
        'Novembre',
        'Décembre'
    ],
    monthNamesShort: [
        'Jan.',
        'Fév.',
        'Mars',
        'Avr.',
        'Mai',
        'Juin',
        'Juil.',
        'Août',
        'Sept.',
        'Oct.',
        'Nov.',
        'Déc.'
    ],
    dayNames: [
        'Dimanche',
        'Lundi',
        'Mardi',
        'Mercredi',
        'Jeudi',
        'Vendredi',
        'Samedi'
    ],
    dayNamesShort: ['Dim.', 'Lun.', 'Mar.', 'Mer.', 'Jeu.', 'Ven.', 'Sam.'],
    today: "Aujourd'hui",
    firstDay: 1 // Lundi comme premier jour de la semaine
};
LocaleConfig.defaultLocale = 'fr';

type ViewMode = 'calendar' | 'list';

export default function CalendarScreen() {
    const [viewMode, setViewMode] = useState<ViewMode>('calendar');
    const [selectedDate, setSelectedDate] = useState<string>();
    const [activities, setActivities] = useState<Activity[]>([]);
    const [upcomingActivities, setUpcomingActivities] = useState<Activity[]>([]);
    const [pastActivities, setPastActivities] = useState<Activity[]>([]);
    const [isAddModalVisible, setIsAddModalVisible] = useState(false);
    const [isEditModalVisible, setIsEditModalVisible] = useState(false);
    const [isNotificationModalVisible, setIsNotificationModalVisible] = useState(false);
    const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null);
    const [unreadNotifications, setUnreadNotifications] = useState(0);
    const [isRefreshing, setIsRefreshing] = useState(false);

    const loadData = useCallback(async () => {
        try {
            const [allActivities, upcoming, past, unreadCount] = await Promise.all([
                dataStore.getActivities(),
                dataStore.getUpcomingActivities(),
                dataStore.getPastActivities(),
                dataStore.getUnreadNotificationsCount()
            ]);
            
            setActivities(allActivities);
            setUpcomingActivities(upcoming);
            setPastActivities(past);
            setUnreadNotifications(unreadCount);
        } catch (error) {
            console.error('Erreur lors du chargement des données:', error);
        }
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const onRefresh = useCallback(async () => {
        setIsRefreshing(true);
        await loadData();
        setIsRefreshing(false);
    }, [loadData]);

    const handleActivityPress = (activity: Activity) => {
        Alert.alert(
            activity.title,
            `${activity.comment}\n\nStatut: ${getStatusLabel(activity.status)}`,
            [
                { text: 'Fermer', style: 'cancel' },
                { text: 'Modifier', onPress: () => handleEditActivity(activity) }
            ]
        );
    };

    const handleEditActivity = (activity: Activity) => {
        setSelectedActivity(activity);
        setIsEditModalVisible(true);
    };

    const handleActivityUpdated = useCallback(() => {
        loadData();
        setIsEditModalVisible(false);
        setSelectedActivity(null);
    }, [loadData]);

    const handleShowNotifications = useCallback(() => {
        setIsNotificationModalVisible(true);
    }, []);

    const getMarkedDates = () => {
        const marked: { [key: string]: any } = {};
        
        activities.forEach(activity => {
            if (activity.date) {
                marked[activity.date] = {
                    marked: true,
                    dotColor: getStatusColor(activity.status)
                };
            }
        });

        if (selectedDate) {
            marked[selectedDate] = {
                ...marked[selectedDate],
                selected: true,
                selectedColor: COLORS.primary
            };
        }

        return marked;
    };

    const getActivitiesForDate = (date: string) => {
        return activities.filter(activity => activity.date === date);
    };

    const renderHeader = () => (
        <TabHeader 
            title="Activités"
            rightIconName="bell"
            onRightIconPress={handleShowNotifications}
            notificationCount={unreadNotifications}
        />
    );

    const handleViewModeChange = (mode: ViewMode) => {
        setViewMode(mode);
        // Réinitialiser la date sélectionnée quand on change de vue
        if (mode === 'list') {
            setSelectedDate(undefined);
        }
    };

    const renderToggleButtons = () => (
        <View style={styles.toggleContainer}>
            <View style={styles.viewToggle}>
                <TouchableOpacity
                    style={[styles.toggleButton, viewMode === 'calendar' && styles.toggleButtonActive]}
                    onPress={() => handleViewModeChange('calendar')}
                >
                    <Text style={[styles.toggleText, viewMode === 'calendar' && styles.toggleTextActive]}>
                        Calendrier
                    </Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.toggleButton, viewMode === 'list' && styles.toggleButtonActive]}
                    onPress={() => handleViewModeChange('list')}
                >
                    <Text style={[styles.toggleText, viewMode === 'list' && styles.toggleTextActive]}>
                        Liste
                    </Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    const renderSelectedDateSection = () => {
        if (!selectedDate) return null;

        const selectedActivities = getActivitiesForDate(selectedDate);
        const selectedDateFormatted = new Date(selectedDate).toLocaleDateString('fr-FR', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });

        return (
            <View style={styles.selectedDateSection}>
                <Text style={styles.selectedDateTitle}>{selectedDateFormatted}</Text>
                
                {selectedActivities.length === 0 ? (
                    <View style={styles.noActivityContainer}>
                        <MaterialCommunityIcons name="calendar-blank" size={32} color={COLORS.muted} />
                        <Text style={styles.noActivityText}>Aucune activité prévue</Text>
                    </View>
                ) : (
                    <View style={styles.dayActivitiesContainer}>
                        {selectedActivities.map((activity) => (
                            <ActivityItem
                                key={activity.id}
                                activity={activity}
                                onPress={() => handleActivityPress(activity)}
                            />
                        ))}
                    </View>
                )}
                
                <TouchableOpacity
                    style={styles.addActivityForDateButton}
                    onPress={() => setIsAddModalVisible(true)}
                >
                    <MaterialCommunityIcons name="plus" size={20} color={COLORS.primary} />
                    <Text style={styles.addActivityForDateText}>
                        Ajouter une activité pour ce jour
                    </Text>
                </TouchableOpacity>
            </View>
        );
    };

    const renderCalendarView = () => (
        <ScrollView 
            style={styles.calendarContainer}
            refreshControl={
                <RefreshControl
                    refreshing={isRefreshing}
                    onRefresh={onRefresh}
                    colors={[COLORS.primary]}
                />
            }
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 20 }}
        >            
            <Calendar
                markedDates={getMarkedDates()}
                onDayPress={(day) => setSelectedDate(day.dateString)}
                firstDay={1}
                theme={{
                    backgroundColor: COLORS.background,
                    calendarBackground: COLORS.white,
                    textSectionTitleColor: COLORS.text,
                    selectedDayBackgroundColor: COLORS.primary,
                    selectedDayTextColor: COLORS.white,
                    todayTextColor: COLORS.primary,
                    dayTextColor: COLORS.text,
                    textDisabledColor: COLORS.muted,
                    dotColor: COLORS.primary,
                    selectedDotColor: COLORS.white,
                    arrowColor: COLORS.primary,
                    monthTextColor: COLORS.text,
                    indicatorColor: COLORS.primary,
                    textDayFontWeight: '400',
                    textMonthFontWeight: 'bold',
                    textDayHeaderFontWeight: '600',
                    textDayFontSize: 16,
                    textMonthFontSize: 18,
                    textDayHeaderFontSize: 14
                }}
            />
            
            {renderSelectedDateSection()}
            
        </ScrollView>
    );


    const renderListView = () => (
        <ScrollView 
            style={styles.listContainer}
            refreshControl={
                <RefreshControl
                    refreshing={isRefreshing}
                    onRefresh={onRefresh}
                    colors={[COLORS.primary]}
                />
            }
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 100 }}
        >
            {/* Section À venir */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>À venir</Text>
                {upcomingActivities.length === 0 ? (
                    <View style={styles.emptySection}>
                        <Text style={styles.emptySectionText}>Aucune activité prévue</Text>
                    </View>
                ) : (
                    upcomingActivities.map((activity) => (
                        <ActivityItem
                            key={activity.id}
                            activity={activity}
                            onPress={() => handleActivityPress(activity)}
                        />
                    ))
                )}
            </View>

            {/* Section Passées */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Passées</Text>
                {pastActivities.length === 0 ? (
                    <View style={styles.emptySection}>
                        <Text style={styles.emptySectionText}>Aucune activité passée</Text>
                    </View>
                ) : (
                    pastActivities.map((activity) => (
                        <ActivityItem
                            key={activity.id}
                            activity={activity}
                            onPress={() => handleActivityPress(activity)}
                        />
                    ))
                )}
            </View>
        </ScrollView>
    );

    return (
        <View style={styles.container}>
            {renderHeader()}
            {renderToggleButtons()}
            
            {viewMode === 'calendar' ? renderCalendarView() : renderListView()}

            <AddActivityModal
                visible={isAddModalVisible}
                onClose={() => setIsAddModalVisible(false)}
                onActivityAdded={loadData}
                selectedDate={selectedDate}
            />

            <EditActivityModal
                visible={isEditModalVisible}
                activity={selectedActivity}
                onClose={() => {
                    setIsEditModalVisible(false);
                    setSelectedActivity(null);
                }}
                onUpdate={handleActivityUpdated}
            />

            <NotificationModal
                visible={isNotificationModalVisible}
                onClose={() => setIsNotificationModalVisible(false)}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    toggleContainer: {
        backgroundColor: COLORS.white,
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    viewToggle: {
        flexDirection: 'row',
        backgroundColor: COLORS.light,
        borderRadius: 8,
        padding: 4,
    },
    toggleButton: {
        flex: 1,
        paddingVertical: 8,
        alignItems: 'center',
        borderRadius: 6,
    },
    toggleButtonActive: {
        backgroundColor: COLORS.primary,
    },
    toggleText: {
        fontSize: 14,
        fontWeight: '600',
        color: COLORS.muted,
    },
    toggleTextActive: {
        color: COLORS.white,
    },
    timeToggle: {
        flexDirection: 'row',
        marginTop: 12,
        gap: 8,
    },
    timeButton: {
        paddingHorizontal: 16,
        paddingVertical: 6,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    timeButtonActive: {
        backgroundColor: COLORS.primary,
        borderColor: COLORS.primary,
    },
    timeText: {
        fontSize: 14,
        color: COLORS.text,
    },
    timeTextActive: {
        color: COLORS.white,
    },
    content: {
        flex: 1,
    },
    calendarContainer: {
        flex: 1,
        backgroundColor: COLORS.white,
        marginHorizontal: 10,
        marginTop: 10,
        borderRadius: 12,
        overflow: 'hidden',
        shadowColor: COLORS.black,
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.1,
        shadowRadius: 3.84,
        marginBottom: 10,
        // elevation: 5,
    },
    upcomingSection: {
        flex: 1,
        marginTop: 16,
        paddingBottom: 100,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.text,
        marginHorizontal: 16,
        marginBottom: 12,
    },
    listContainer: {
        flex: 1,
        paddingTop: 16,
        paddingBottom: 100,
    },
    emptyState: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 60,
    },
    emptyText: {
        fontSize: 18,
        fontWeight: '600',
        color: COLORS.muted,
        marginTop: 16,
    },
    emptySubtext: {
        fontSize: 14,
        color: COLORS.muted,
        marginTop: 8,
        textAlign: 'center',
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
    upcomingTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: COLORS.text,
        marginBottom: 12,
    },
    section: {
        marginTop: 16,
        marginHorizontal: 16,
    },
    emptySection: {
        backgroundColor: COLORS.white,
        borderRadius: 12,
        padding: 20,
        alignItems: 'center',
        marginVertical: 8,
    },
    emptySectionText: {
        fontSize: 14,
        color: COLORS.muted,
        textAlign: 'center',
    },
    selectedDateSection: {
        backgroundColor: COLORS.white,
        marginHorizontal: 16,
        marginTop: 16,
        marginBottom: 16,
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
    selectedDateTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: COLORS.text,
        marginBottom: 12,
        textAlign: 'center',
        textTransform: 'capitalize',
    },
    noActivityContainer: {
        alignItems: 'center',
        paddingVertical: 20,
    },
    noActivityText: {
        fontSize: 16,
        color: COLORS.muted,
        marginTop: 8,
        textAlign: 'center',
    },
    dayActivitiesContainer: {
        marginBottom: 12,
    },
    addActivityForDateButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: COLORS.light,
        borderRadius: 8,
        paddingVertical: 12,
        paddingHorizontal: 16,
        marginTop: 8,
        borderWidth: 1,
        borderColor: COLORS.primary,
        borderStyle: 'dashed',
    },
    addActivityForDateText: {
        fontSize: 14,
        color: COLORS.primary,
        fontWeight: '500',
        marginLeft: 8,
    },
});