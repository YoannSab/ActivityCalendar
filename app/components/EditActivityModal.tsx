import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  StyleSheet,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { COLORS } from '../../constants/Colors';
import { Activity, ActivityCategory, ActivityStatus, ActivityCategoryLabels, ActivityCategoryIcons } from '../../data/types';
import { dataStore } from '@/data/dataService';
import { getStatusLabel, getStatusColor, formatDateForDisplay } from '../../utils/activityUtils';

interface EditActivityModalProps {
  visible: boolean;
  activity: Activity | null;
  onClose: () => void;
  onUpdate: () => void;
}

export default function EditActivityModal({ visible, activity, onClose, onUpdate }: EditActivityModalProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ActivityCategory>(ActivityCategory.AUTRES);
  const [time, setTime] = useState(new Date());
  const [comment, setComment] = useState('');
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [currentUser, setCurrentUser] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const getCurrentUser = async () => {
      const user = await dataStore.getCurrentUser();
      setCurrentUser(user?.id || null);
    };
    getCurrentUser();
  }, []);

  useEffect(() => {
    if (activity) {
      setTitle(activity.title);
      setCategory(activity.category);
      const [hours, minutes] = activity.time.split(':');
      const timeDate = new Date();
      timeDate.setHours(parseInt(hours), parseInt(minutes));
      setTime(timeDate);
      setComment(activity.comment || '');
    }
  }, [activity]);

  const canModifyStatus = () => {
    if (!activity || !currentUser) return false;
    // On peut modifier le statut seulement si on n'est pas le dernier modificateur
    const lastModifier = activity.lastModifiedBy || activity.createdBy;
    return lastModifier !== currentUser;
  };

  const handleSave = async () => {
    if (!activity) return;

    if (!title.trim()) {
      Alert.alert('Erreur', 'Le titre est obligatoire');
      return;
    }

    setIsLoading(true);
    try {
      const timeString = time.toTimeString().slice(0, 5);
      
      await dataStore.updateActivity(activity.id, {
        title: title.trim(),
        category,
        time: timeString,
        comment: comment.trim(),
        lastModifiedBy: currentUser || undefined
      });

      onUpdate();
      Alert.alert('Succès', 'Activité mise à jour avec succès !');
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de mettre à jour l\'activité');
    } finally {
      setIsLoading(false);
    }
  };

  const handleStatusChange = async (newStatus: ActivityStatus) => {
    if (!activity || !canModifyStatus()) return;

    setIsLoading(true);
    try {
      await dataStore.updateActivity(activity.id, {
        status: newStatus,
        lastModifiedBy: currentUser || undefined
      });

      onUpdate();
      const statusText = newStatus === ActivityStatus.ACCEPTED ? 'acceptée' : 'refusée';
      Alert.alert('Succès', `Activité ${statusText} !`);
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de changer le statut');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!activity) return;

    Alert.alert(
      'Supprimer l\'activité',
      'Êtes-vous sûr de vouloir supprimer cette activité ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            try {
              await dataStore.deleteActivity(activity.id);
              onUpdate();
              onClose();
              Alert.alert('Succès', 'Activité supprimée');
            } catch (error) {
              Alert.alert('Erreur', 'Impossible de supprimer l\'activité');
            }
          }
        }
      ]
    );
  };

  if (!activity) return null;

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose}>
            <Text style={styles.cancelButton}>Annuler</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Modifier l'activité</Text>
          <TouchableOpacity onPress={handleDelete}>
            <MaterialCommunityIcons name="delete" size={24} color={COLORS.danger} />
          </TouchableOpacity>
        </View>

        {/* Date et statut */}
        <View style={styles.dateStatusContainer}>
          <View style={styles.dateInfo}>
            <MaterialCommunityIcons name="calendar" size={20} color={COLORS.primary} />
            <Text style={styles.dateText}>{formatDateForDisplay(activity.date)}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(activity.status) + '20' }]}>
            <Text style={[styles.statusText, { color: getStatusColor(activity.status) }]}>
              {getStatusLabel(activity.status)}
            </Text>
          </View>
        </View>

        <ScrollView style={styles.form} showsVerticalScrollIndicator={false}>
          <View style={styles.section}>
            <Text style={styles.label}>Titre *</Text>
            <TextInput
              style={styles.input}
              value={title}
              onChangeText={setTitle}
              placeholder="Titre de l'activité"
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
            <Text style={styles.label}>Heure</Text>
            <TouchableOpacity
              style={styles.timeButton}
              onPress={() => setShowTimePicker(true)}
            >
              <MaterialCommunityIcons name="clock-outline" size={20} color={COLORS.primary} />
              <Text style={styles.timeText}>
                {time.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>Commentaire</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={comment}
              onChangeText={setComment}
              placeholder="Détails supplémentaires..."
              placeholderTextColor={COLORS.muted}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>

          {/* Boutons de statut */}
          {canModifyStatus() && (
            <View style={styles.section}>
              <Text style={styles.label}>Actions</Text>
              <View style={styles.statusButtons}>
                {activity.status !== ActivityStatus.ACCEPTED && (
                  <TouchableOpacity
                    style={[styles.statusButton, styles.acceptButton]}
                    onPress={() => handleStatusChange(ActivityStatus.ACCEPTED)}
                    disabled={isLoading}
                  >
                    <MaterialCommunityIcons name="check" size={20} color={COLORS.white} />
                    <Text style={styles.statusButtonText}>Accepter</Text>
                  </TouchableOpacity>
                )}

                {activity.status !== ActivityStatus.REJECTED && (
                  <TouchableOpacity
                    style={[styles.statusButton, styles.rejectButton]}
                    onPress={() => handleStatusChange(ActivityStatus.REJECTED)}
                    disabled={isLoading}
                  >
                    <MaterialCommunityIcons name="close" size={20} color={COLORS.white} />
                    <Text style={styles.statusButtonText}>Refuser</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          )}

          <TouchableOpacity
            style={[styles.saveButton, isLoading && styles.disabledButton]}
            onPress={handleSave}
            disabled={isLoading}
          >
            <Text style={styles.saveButtonText}>
              {isLoading ? 'Sauvegarde...' : 'Sauvegarder les modifications'}
            </Text>
          </TouchableOpacity>
        </ScrollView>

        {showTimePicker && (
          <DateTimePicker
            value={time}
            mode="time"
            is24Hour={true}
            display="default"
            onChange={(event, selectedTime) => {
              setShowTimePicker(false);
              if (selectedTime) {
                setTime(selectedTime);
              }
            }}
          />
        )}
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
  dateStatusContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  dateInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dateText: {
    fontSize: 16,
    color: COLORS.text,
    marginLeft: 8,
    textTransform: 'capitalize',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
  },
  form: {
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
  timeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  timeText: {
    fontSize: 16,
    color: COLORS.text,
    marginLeft: 8,
  },
  statusButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  statusButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  acceptButton: {
    backgroundColor: COLORS.success,
  },
  rejectButton: {
    backgroundColor: COLORS.danger,
  },
  statusButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600',
  },
  saveButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 32,
  },
  saveButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600',
  },
  disabledButton: {
    opacity: 0.5,
  },
});
