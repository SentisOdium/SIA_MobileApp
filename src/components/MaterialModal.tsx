import React from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Linking,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { LearningMaterial } from '../types/curriculum';
import { BWButton } from './BWButton';
import { COLORS } from '../constants/theme';

interface MaterialModalProps {
  visible: boolean;
  material: LearningMaterial | null;
  onClose: () => void;
  onEdit?: () => void;
  isInstructor?: boolean;
}

export const MaterialModal: React.FC<MaterialModalProps> = ({
  visible,
  material,
  onClose,
  onEdit,
  isInstructor = false,
}) => {
  if (!material) return null;

  const isPowerPoint = material.material_type === 'powerpoint';
  const isVideo = material.material_type === 'youtube';
  const isPdf = material.material_type === 'pdf';

  const isPlaceholderVideo =
    isVideo &&
    (!material.material_url ||
      material.material_url.includes('placeholder') ||
      material.material_url === '');

  const handleOpenVideo = () => {
    if (material.material_url && !isPlaceholderVideo) {
      Linking.openURL(material.material_url).catch((err) =>
        console.warn('Could not open video URL:', err)
      );
    }
  };

  const handleOpenPdf = () => {
    onClose();
    router.push({
      pathname: '/pdf-viewer',
      params: {
        file: material.material_url,
        title: material.material_title,
      },
    });
  };

  const getIconName = (): keyof typeof Ionicons.glyphMap => {
    if (isPowerPoint) return 'easel-outline';
    if (isVideo) return 'logo-youtube';
    if (isPdf) return 'document-text-outline';
    return 'document-outline';
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.backdrop}>
        <View style={styles.card}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.titleRow}>
              <View style={styles.headerIconCircle}>
                <Ionicons name={getIconName()} size={18} color={COLORS.maroon} />
              </View>
              <Text style={styles.title}>
                {isPowerPoint
                  ? 'POWERPOINT PRESENTATION'
                  : isVideo
                  ? 'VIDEO LECTURE'
                  : 'LEARNING MATERIAL'}
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={20} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.body} contentContainerStyle={styles.bodyContent}>
            {/* Title & Description */}
            <Text style={styles.materialTitle}>{material.material_title}</Text>
            {material.material_description ? (
              <Text style={styles.materialDescription}>{material.material_description}</Text>
            ) : null}

            {/* PowerPoint Info */}
            {isPowerPoint && (
              <View style={styles.infoBox}>
                <View style={styles.infoRow}>
                  <Ionicons name="folder-open-outline" size={16} color={COLORS.maroon} />
                  <Text style={styles.infoBoxHeading}>OFFLINE LOCAL SLIDE DECK</Text>
                </View>
                <Text style={styles.infoBoxText}>
                  This PowerPoint presentation is stored directly within your mobile app
                  directory:
                </Text>
                <View style={styles.pathBadge}>
                  <Text style={styles.pathText}>
                    PPT FOR MOBILE APP/{material.material_url}
                  </Text>
                </View>
                <View style={styles.statusPill}>
                  <Ionicons name="checkmark-circle" size={14} color={COLORS.maroon} />
                  <Text style={styles.statusPillText}>READY FOR OFFLINE STUDY</Text>
                </View>
              </View>
            )}

            {/* YouTube Video Info */}
            {isVideo && (
              <View style={styles.infoBox}>
                <View style={styles.infoRow}>
                  <Ionicons name="play-circle-outline" size={16} color={COLORS.maroon} />
                  <Text style={styles.infoBoxHeading}>VIDEO STREAM</Text>
                </View>

                {isPlaceholderVideo ? (
                  <View style={styles.pendingBadge}>
                    <Ionicons name="time-outline" size={16} color={COLORS.textSecondary} />
                    <Text style={styles.pendingText}>
                      LINK PENDING: The instructor has not yet posted the final YouTube link
                      for this module. Check back shortly.
                    </Text>
                  </View>
                ) : (
                  <>
                    <Text style={styles.infoBoxText}>
                      Tap below to launch the video lecture in your browser or YouTube app:
                    </Text>
                    <View style={styles.pathBadge}>
                      <Text style={styles.pathText} numberOfLines={1}>
                        {material.material_url}
                      </Text>
                    </View>
                    <BWButton
                      title="WATCH ON YOUTUBE"
                      onPress={handleOpenVideo}
                      icon={<Ionicons name="open-outline" size={16} color={COLORS.white} />}
                    />
                  </>
                )}
              </View>
            )}

            {/* PDF File Info & In-App Viewer Button */}
            {isPdf && (
              <View style={styles.infoBox}>
                <View style={styles.infoRow}>
                  <Ionicons name="document-text-outline" size={16} color={COLORS.maroon} />
                  <Text style={styles.infoBoxHeading}>IN-APP SLIDE DECK</Text>
                </View>
                <Text style={styles.infoBoxText}>
                  Converted from PowerPoint to high-definition vector PDF for direct in-app reading without external apps.
                </Text>
                <View style={styles.pathBadge}>
                  <Text style={styles.pathText}>
                    {material.material_url}
                  </Text>
                </View>
                <BWButton
                  title="OPEN SLIDE DECK IN-APP"
                  onPress={handleOpenPdf}
                  icon={<Ionicons name="eye-outline" size={16} color={COLORS.white} />}
                />
              </View>
            )}
          </ScrollView>

          {/* Footer Actions */}
          <View style={styles.footer}>
            {isInstructor && onEdit && (
              <View style={styles.editBtnWrapper}>
                <BWButton
                  title="EDIT MATERIAL (INSTRUCTOR)"
                  onPress={() => {
                    onClose();
                    onEdit();
                  }}
                  icon={<Ionicons name="pencil" size={16} color={COLORS.white} />}
                />
              </View>
            )}
            <BWButton title="CLOSE" variant="secondary" onPress={onClose} />
          </View>
        </View>
      </View>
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
    maxHeight: '85%',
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
  title: {
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 1.2,
    color: COLORS.maroon,
  },
  closeBtn: {
    padding: 4,
  },
  body: {
    maxHeight: 380,
  },
  bodyContent: {
    padding: 16,
    gap: 12,
  },
  materialTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.textPrimary,
    letterSpacing: 0.5,
  },
  materialDescription: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
  infoBox: {
    borderWidth: 1.5,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surfaceAlt,
    padding: 14,
    borderRadius: 6,
    gap: 10,
    marginTop: 6,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  infoBoxHeading: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
    color: COLORS.maroon,
  },
  infoBoxText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    lineHeight: 16,
  },
  pathBadge: {
    backgroundColor: COLORS.maroonSurface,
    borderWidth: 1,
    borderColor: COLORS.maroonBorder,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 4,
  },
  pathText: {
    fontFamily: 'monospace',
    fontSize: 11,
    color: COLORS.maroonDark,
    fontWeight: '700',
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    backgroundColor: COLORS.maroonSurface,
    borderWidth: 1,
    borderColor: COLORS.maroonBorder,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 4,
  },
  statusPillText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
    color: COLORS.maroon,
  },
  pendingBadge: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 10,
    borderRadius: 4,
  },
  pendingText: {
    flex: 1,
    fontSize: 11,
    color: COLORS.textSecondary,
    lineHeight: 16,
    fontWeight: '600',
  },
  footer: {
    padding: 16,
    borderTopWidth: 1.5,
    borderTopColor: COLORS.border,
  },
  editBtnWrapper: {
    marginBottom: 8,
  },
});
