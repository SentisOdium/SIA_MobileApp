import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LearningMaterial } from '../types/curriculum';
import { BWInput } from './BWInput';
import { BWButton } from './BWButton';
import { updateLearningMaterial } from '../services/api';
import { COLORS } from '../constants/theme';

interface EditMaterialModalProps {
  visible: boolean;
  material: LearningMaterial | null;
  onClose: () => void;
  onSaved: (updated: LearningMaterial) => void;
}

interface EditMaterialFormProps {
  material: LearningMaterial;
  onClose: () => void;
  onSaved: (updated: LearningMaterial) => void;
}

const EditMaterialForm: React.FC<EditMaterialFormProps> = ({
  material,
  onClose,
  onSaved,
}) => {
  const [title, setTitle] = useState(material.material_title || '');
  const [url, setUrl] = useState(material.material_url || '');
  const [description, setDescription] = useState(material.material_description || '');
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isVideo = material.material_type === 'youtube';

  const handleSave = async () => {
    if (!title.trim()) {
      setErrorMessage('Material title is required.');
      return;
    }

    if (!url.trim()) {
      setErrorMessage(
        isVideo
          ? 'YouTube URL is required.'
          : 'File name is required.'
      );
      return;
    }

    setSaving(true);
    setErrorMessage(null);

    try {
      const updated = await updateLearningMaterial(material.material_id, {
        material_title: title.trim(),
        material_url: url.trim(),
        material_description: description.trim() || null,
        material_type: material.material_type,
      });

      onSaved(updated);
      onClose();
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to update material.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.card}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <View style={styles.headerIconCircle}>
            <Ionicons
              name={isVideo ? 'logo-youtube' : 'document-text-outline'}
              size={18}
              color={COLORS.maroon}
            />
          </View>
          <Text style={styles.headerTitle}>
            {isVideo ? 'EDIT YOUTUBE LINK' : 'EDIT PDF FILE NAME'}
          </Text>
        </View>
        <TouchableOpacity onPress={onClose} style={styles.closeBtn} disabled={saving}>
          <Ionicons name="close" size={20} color={COLORS.textSecondary} />
        </TouchableOpacity>
      </View>

      {/* Form Content */}
      <ScrollView
        style={styles.formContainer}
        contentContainerStyle={styles.formContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.instructorBadge}>
          <Ionicons name="shield-checkmark" size={14} color={COLORS.maroon} />
          <Text style={styles.instructorBadgeText}>
            INSTRUCTOR MATERIAL EDITOR
          </Text>
        </View>

        {errorMessage && (
          <View style={styles.errorBanner}>
            <Ionicons name="alert-circle" size={16} color={COLORS.danger} />
            <Text style={styles.errorBannerText}>{errorMessage}</Text>
          </View>
        )}

        <BWInput
          label="MATERIAL TITLE"
          value={title}
          onChangeText={setTitle}
          placeholder="e.g. What Is System Integration - Slides"
        />

        {isVideo ? (
          <BWInput
            label="YOUTUBE VIDEO LINK"
            value={url}
            onChangeText={setUrl}
            placeholder="https://www.youtube.com/watch?v=..."
            keyboardType="url"
            autoCapitalize="none"
          />
        ) : (
          <BWInput
            label="PDF SLIDE FILE NAME"
            value={url}
            onChangeText={setUrl}
            placeholder="e.g. pt1.pdf"
            autoCapitalize="none"
          />
        )}

        <BWInput
          label="DESCRIPTION (OPTIONAL)"
          value={description}
          onChangeText={setDescription}
          placeholder="Add summary notes or lecture instructions"
          multiline
          numberOfLines={3}
        />
      </ScrollView>

      {/* Footer Actions */}
      <View style={styles.footer}>
        <BWButton
          title={saving ? 'SAVING...' : 'SAVE CHANGES'}
          onPress={handleSave}
          disabled={saving}
          isLoading={saving}
          icon={<Ionicons name="checkmark" size={16} color={COLORS.white} />}
        />
        <View style={styles.cancelWrapper}>
          <BWButton
            title="CANCEL"
            variant="secondary"
            onPress={onClose}
            disabled={saving}
          />
        </View>
      </View>
    </View>
  );
};

export const EditMaterialModal: React.FC<EditMaterialModalProps> = ({
  visible,
  material,
  onClose,
  onSaved,
}) => {
  if (!visible || !material) return null;

  return (
    <Modal visible={visible} transparent animationType="fade">
      <KeyboardAvoidingView
        style={styles.backdrop}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <EditMaterialForm
          key={material.material_id}
          material={material}
          onClose={onClose}
          onSaved={onSaved}
        />
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    maxHeight: '90%',
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.maroonBorder,
    borderRadius: 8,
    shadowColor: COLORS.maroon,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1.5,
    borderBottomColor: COLORS.border,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerIconCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.maroonSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 1.2,
    color: COLORS.maroon,
  },
  closeBtn: {
    padding: 4,
  },
  formContainer: {
    maxHeight: 420,
  },
  formContent: {
    padding: 16,
    gap: 14,
  },
  instructorBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.maroonSurface,
    borderWidth: 1,
    borderColor: COLORS.maroonBorder,
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  instructorBadgeText: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.8,
    color: COLORS.maroon,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.dangerSurface,
    borderWidth: 1,
    borderColor: COLORS.danger,
    padding: 10,
    borderRadius: 4,
  },
  errorBannerText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.danger,
    flex: 1,
  },
  footer: {
    padding: 16,
    borderTopWidth: 1.5,
    borderTopColor: COLORS.border,
    gap: 8,
  },
  cancelWrapper: {
    marginTop: 2,
  },
});
