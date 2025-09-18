import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Activity, ActivityCategoryLabels, ActivityCategoryIcons } from '../../data/types';
import { COLORS } from '../../constants/Colors';
import { getStatusLabel, getStatusColor, formatDateShort } from '../../utils/activityUtils';

interface ActivityItemProps {
  activity: Activity;
  onPress: () => void;
}

export default function ActivityItem({ activity, onPress }: ActivityItemProps) {
  return (
    <TouchableOpacity style={styles.container} onPress={onPress}>
      <View style={styles.iconContainer}>
        <MaterialCommunityIcons
          name={ActivityCategoryIcons[activity.category] as any}
          size={24}
          color={COLORS.primary}
        />
      </View>
      
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title} numberOfLines={1}>
            {activity.title}
          </Text>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(activity.status) }]}>
            <Text style={styles.statusText}>
              {getStatusLabel(activity.status)}
            </Text>
          </View>
        </View>
        
        <Text style={styles.category}>
          {ActivityCategoryLabels[activity.category]}
        </Text>
        
        <View style={styles.dateTime}>
          <MaterialCommunityIcons name="calendar" size={16} color={COLORS.muted} />
          <Text style={styles.dateText}>
            {formatDateShort(activity.date)} à {activity.time}
          </Text>
        </View>
        
        {activity.comment && (
          <Text style={styles.comment} numberOfLines={2}>
            {activity.comment}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 4,
    borderRadius: 12,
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
    backgroundColor: COLORS.primary + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  content: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    flex: 1,
    marginRight: 8,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.white,
    textTransform: 'uppercase',
  },
  category: {
    fontSize: 14,
    color: COLORS.muted,
    marginBottom: 8,
  },
  dateTime: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  dateText: {
    fontSize: 14,
    color: COLORS.muted,
    marginLeft: 4,
  },
  comment: {
    fontSize: 14,
    color: COLORS.text,
    fontStyle: 'italic',
  },
});
