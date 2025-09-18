import React, { useState } from 'react';
import {
  View,
  Text,
  Modal,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import DateTimePicker from '@react-native-community/datetimepicker';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Activity, ActivityCategory, ActivityStatus, ActivityCategoryLabels, ActivityCategoryIcons } from '../../data/types';
import { dataStore } from '../../data/dataService';
import { COLORS } from '../../constants/Colors';
import { formatDateForDisplay } from '../../utils/activityUtils';

interface AddActivityModalProps {
  visible: boolean;
  onClose: () => void;
  onActivityAdded: () => void;
  selectedDate?: string;
}

export default function AddActivityModal({ visible, onClose, onActivityAdded, selectedDate }: AddActivityModalProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ActivityCategory>(ActivityCategory.CHILL);
  const [date, setDate] = useState(selectedDate || new Date().toISOString().split('T')[0]);
  const [time, setTime] = useState(() => {
    const defaultTime = new Date();
    defaultTime.setHours(18, 0, 0, 0);
    return defaultTime;
  });
  const [comment, setComment] = useState('');
  const [showTimePicker, setShowTimePicker] = useState(false);

  // Mettre à jour la date quand selectedDate change
  React.useEffect(() => {
    if (selectedDate) {
      setDate(selectedDate);
    }
  }, [selectedDate]);

  const resetForm = () => {
    setTitle('');
    setCategory(ActivityCategory.CHILL);
    setDate(selectedDate || new Date().toISOString().split('T')[0]);
    const defaultTime = new Date();
    defaultTime.setHours(18, 0, 0, 0);
    setTime(defaultTime);
    setComment('');
  };

  const handleSubmit = async () => {
    if (!title.trim()) {
      Alert.alert('Erreur', 'Veuillez saisir un titre pour l\'activité');
      return;
    }

    try {
      const currentUser = await dataStore.getCurrentUser();
      console.log('Current user:', currentUser);
      if (!currentUser) {
        Alert.alert('Erreur', 'Utilisateur non connecté');
        return;
      }

      const timeString = time.toTimeString().slice(0, 5);

      await dataStore.addActivity({
        title: title.trim(),
        category,
        date,
        time: timeString,
        comment: comment.trim(),
        status: ActivityStatus.PENDING,
        createdBy: currentUser.id
      });

      resetForm();
      onActivityAdded();
      onClose();
      Alert.alert('Succès', 'Activité ajoutée avec succès !');
    } catch (error) {
      console.error('Erreur lors de l\'ajout de l\'activité:', error);
      Alert.alert('Erreur', 'Impossible d\'ajouter l\'activité');
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose}>
            <MaterialCommunityIcons name="close" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.title}>Nouvelle Activité</Text>
          <TouchableOpacity onPress={handleSubmit} style={styles.saveButton}>
            <Text style={styles.saveButtonText}>Ajouter</Text>
          </TouchableOpacity>
        </View>

        {selectedDate && (
          <View style={styles.selectedDateContainer}>
            <MaterialCommunityIcons name="calendar" size={20} color={COLORS.primary} />
            <Text style={styles.selectedDateText}>
              {formatDateForDisplay(date)}
            </Text>
          </View>
        )}

        <ScrollView style={styles.form}>
          <View style={styles.section}>
            <Text style={styles.label}>Titre</Text>
            <TextInput
              style={styles.input}
              value={title}
              onChangeText={setTitle}
              placeholder="Titre de l'activité"
              placeholderTextColor={COLORS.text + '80'}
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

          {!selectedDate && (
            <View style={styles.section}>
              <Text style={styles.label}>Date</Text>
              <TextInput
                style={styles.input}
                value={date}
                onChangeText={setDate}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={COLORS.text + '80'}
              />
            </View>
          )}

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
            <Text style={styles.label}>Commentaire (optionnel)</Text>
            <TextInput
              style={[styles.input, styles.commentInput]}
              value={comment}
              onChangeText={setComment}
              placeholder="Détails supplémentaires..."
              placeholderTextColor={COLORS.text + '80'}
              multiline
              numberOfLines={3}
            />
          </View>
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
      </SafeAreaView>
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
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  saveButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  saveButtonText: {
    color: 'white',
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
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: COLORS.text,
    backgroundColor: 'white',
  },
  commentInput: {
    height: 80,
    textAlignVertical: 'top',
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
  selectedDateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.light,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginHorizontal: 16,
    marginTop: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  selectedDateText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.primary,
    marginLeft: 8,
    textTransform: 'capitalize',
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
});
