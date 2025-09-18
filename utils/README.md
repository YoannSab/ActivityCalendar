# Utilitaires ActivityCalendar

Ce dossier contient les fonctions utilitaires communes à toute l'application, suivant le principe DRY (Don't Repeat Yourself).

## Fichiers

### `activityUtils.ts`
Fonctions relatives aux activités et à la gestion des dates/statuts :

- **`getStatusLabel(status)`** : Retourne le libellé français pour un statut d'activité
- **`getStatusColor(status)`** : Retourne la couleur associée à un statut d'activité  
- **`formatDateShort(date)`** : Formate une date au format court (ex: "lun. 12 sept.")
- **`formatDateLong(date)`** : Formate une date au format long (ex: "lundi 12 septembre 2025")
- **`formatDateForDisplay(date)`** : Formate une date pour l'affichage dans les modales
- **`formatDateTimeForNotification(date)`** : Formate une date/heure pour les notifications
- **`formatRelativeTime(date)`** : Formate une date en temps relatif (ex: "il y a 2h")

### `constants.ts`
Constantes communes à l'application :

- **`TIME_CONSTANTS`** : Heures par défaut
- **`NOTIFICATION_MESSAGES`** : Messages d'interface utilisateur
- **`LOCALE_CONFIG`** : Configuration de localisation

### `index.ts`
Point d'entrée pour faciliter les imports depuis ce dossier.

## Usage

```typescript
// Import depuis le dossier utils
import { getStatusLabel, formatDateShort, NOTIFICATION_MESSAGES } from '../../utils';

// Ou import spécifique
import { getStatusLabel } from '../../utils/activityUtils';
```

## Principe DRY

Ces utilitaires centralisent les fonctions qui étaient dupliquées dans plusieurs composants :
- `ActivityItem.tsx`
- `EditActivityModal.tsx` 
- `AddActivityModal.tsx`
- `NotificationModal.tsx`
- `activities.tsx`

Cela améliore la maintenabilité et évite la duplication de code.
