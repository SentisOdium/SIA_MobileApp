import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { fetchClassCurriculum } from '../services/api';
import { ClassCurriculum, LearningMaterial, Subtopic, Topic } from '../types/curriculum';
import { MaterialModal } from '../components/MaterialModal';
import { EditMaterialModal } from '../components/EditMaterialModal';
import { BWButton } from '../components/BWButton';
import { COLORS } from '../constants/theme';

export default function ClassDetailsScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { user } = useAuth();
  const isInstructor = user?.role === 'instructor';

  const [curriculum, setCurriculum] = useState<ClassCurriculum | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [selectedMaterial, setSelectedMaterial] = useState<LearningMaterial | null>(null);
  const [editingMaterial, setEditingMaterial] = useState<LearningMaterial | null>(null);

  const classId = id ? Number(id) : 2; // Default to seeded class ID 2 if not passed

  const loadData = useCallback(async () => {
    try {
      setErrorMessage(null);
      const data = await fetchClassCurriculum(classId);
      setCurriculum(data);
    } catch (err: any) {
      setErrorMessage(err.message || 'Could not load class curriculum.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [classId]);

  useEffect(() => {
    let ignore = false;
    const execute = async () => {
      try {
        const data = await fetchClassCurriculum(classId);
        if (!ignore) {
          setCurriculum(data);
          setErrorMessage(null);
        }
      } catch (err: any) {
        if (!ignore) {
          setErrorMessage(err.message || 'Could not load class curriculum.');
        }
      } finally {
        if (!ignore) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    };

    execute();

    return () => {
      ignore = true;
    };
  }, [classId]);

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const renderMaterialButton = (material: LearningMaterial) => {
    const isPpt = material.material_type === 'powerpoint';
    const isVideo = material.material_type === 'youtube';
    const isPdf = material.material_type === 'pdf';

    return (
      <View key={material.material_id} style={styles.materialPillWrapper}>
        <TouchableOpacity
          style={[
            styles.materialPill,
            isPpt && styles.materialPillPpt,
            isVideo && styles.materialPillVideo,
            isPdf && styles.materialPillPdf,
          ]}
          onPress={() => setSelectedMaterial(material)}
          activeOpacity={0.7}
        >
          <Ionicons
            name={
              isPpt
                ? 'easel-outline'
                : isVideo
                  ? 'logo-youtube'
                  : 'document-text-outline'
            }
            size={14}
            color={COLORS.maroon}
          />
          <Text style={styles.materialPillText} numberOfLines={1}>
            {isPpt
              ? material.material_url || material.material_title
              : isVideo
                ? 'Video Lecture'
                : isPdf
                  ? `${material.material_url} (SLIDES)`
                  : material.material_title}
          </Text>
        </TouchableOpacity>

        {isInstructor && (
          <TouchableOpacity
            style={styles.editPencilBtn}
            onPress={() => setEditingMaterial(material)}
            activeOpacity={0.7}
            accessibilityLabel="Edit material"
          >
            <Ionicons name="pencil" size={12} color={COLORS.maroon} />
          </TouchableOpacity>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Top Header Bar */}
      <View style={styles.headerBar}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={20} color={COLORS.maroon} />
          <Text style={styles.backButtonText}>CLASSES</Text>
        </TouchableOpacity>

        <View style={styles.roleBadge}>
          <Text style={styles.roleBadgeText}>
            {user ? user.role.toUpperCase() : 'STUDENT'}
          </Text>
        </View>
      </View>

      {loading ? (
        <View style={styles.centeredContainer}>
          <ActivityIndicator size="large" color="#000000" />
          <Text style={styles.loadingText}>LOADING CURRICULUM...</Text>
        </View>
      ) : errorMessage ? (
        <View style={styles.centeredContainer}>
          <Ionicons name="alert-circle-outline" size={40} color="#000000" />
          <Text style={styles.errorText}>{errorMessage}</Text>
          <BWButton title="RETRY" onPress={loadData} />
        </View>
      ) : curriculum ? (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.maroon]} />
          }
        >
          {/* Class Hero Banner */}
          <View style={styles.classHeroCard}>
            <View style={styles.codeRow}>
              <View style={styles.codeBadge}>
                <Text style={styles.codeBadgeText}>
                  {curriculum.class_code || `CLASS #${curriculum.class_id}`}
                </Text>
              </View>
              <Text style={styles.topicCountBadge}>
                {curriculum.topics?.length || 0} TOPICS POSTED
              </Text>
            </View>

            <Text style={styles.className}>{curriculum.class_name}</Text>
            {curriculum.class_description ? (
              <Text style={styles.classDescription}>{curriculum.class_description}</Text>
            ) : null}

            <View style={styles.instructorRow}>
              <Ionicons name="person-outline" size={14} color={COLORS.maroon} />
              <Text style={styles.instructorText}>
                Instructor: {curriculum.instructor_name || 'Prof. Maria Clara'}
              </Text>
            </View>
          </View>

          {/* Section Heading */}
          <View style={styles.sectionHeader}>
            <Ionicons name="library-outline" size={18} color={COLORS.maroon} />
            <Text style={styles.sectionTitle}>POSTED TOPICS & LEARNING MATERIALS</Text>
          </View>

          {/* Topics List */}
          {curriculum.topics && curriculum.topics.length > 0 ? (
            curriculum.topics.map((topic: Topic, tIndex: number) => (
              <View key={topic.topic_id} style={styles.topicCard}>
                {/* Topic Header */}
                <View style={styles.topicHeader}>
                  <View style={styles.topicIndexBadge}>
                    <Text style={styles.topicIndexText}>TOPIC {String(tIndex + 1).padStart(2, '0')}</Text>
                  </View>
                  <Text style={styles.topicTitle}>{topic.topic_title}</Text>
                  {topic.topic_description ? (
                    <Text style={styles.topicDesc}>{topic.topic_description}</Text>
                  ) : null}

                  {/* Direct Topic Materials (e.g. pt0.pptx overview deck) */}
                  {topic.direct_materials && topic.direct_materials.length > 0 && (
                    <View style={styles.directMaterialsContainer}>
                      <Text style={styles.directMaterialLabel}>COURSE OVERVIEW SLIDES:</Text>
                      <View style={styles.materialsRow}>
                        {topic.direct_materials.map(renderMaterialButton)}
                      </View>
                    </View>
                  )}
                </View>

                {/* Subtopics List */}
                {topic.subtopics && topic.subtopics.length > 0 ? (
                  <View style={styles.subtopicsContainer}>
                    {topic.subtopics.map((sub: Subtopic, sIndex: number) => (
                      <View key={sub.subtopic_id} style={styles.subtopicItem}>
                        <View style={styles.subtopicTitleRow}>
                          <Text style={styles.subtopicIndex}>
                            {tIndex + 1}.{sIndex + 1}
                          </Text>
                          <Text style={styles.subtopicTitle}>{sub.subtopic_title}</Text>
                        </View>

                        {sub.subtopic_description ? (
                          <Text style={styles.subtopicDesc}>{sub.subtopic_description}</Text>
                        ) : null}

                        {/* Subtopic Materials */}
                        {sub.materials && sub.materials.length > 0 && (
                          <View style={styles.materialsRow}>
                            {sub.materials.map(renderMaterialButton)}
                          </View>
                        )}
                      </View>
                    ))}
                  </View>
                ) : null}
              </View>
            ))
          ) : (
            <View style={styles.emptyCard}>
              <Ionicons name="document-outline" size={32} color="#888888" />
              <Text style={styles.emptyCardText}>No topics posted yet for this class.</Text>
            </View>
          )}
        </ScrollView>
      ) : null}

      {/* Material Presentation & Video Modal */}
      <MaterialModal
        visible={!!selectedMaterial}
        material={selectedMaterial}
        onClose={() => setSelectedMaterial(null)}
        isInstructor={isInstructor}
        onEdit={() => {
          if (selectedMaterial) {
            setEditingMaterial(selectedMaterial);
          }
        }}
      />

      {/* Instructor Edit Material Modal */}
      <EditMaterialModal
        visible={!!editingMaterial}
        material={editingMaterial}
        onClose={() => setEditingMaterial(null)}
        onSaved={(_updated) => {
          loadData();
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  headerBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1.5,
    borderBottomColor: COLORS.border,
    backgroundColor: COLORS.white,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 4,
  },
  backButtonText: {
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1.5,
    color: COLORS.maroon,
  },
  roleBadge: {
    backgroundColor: COLORS.maroon,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 4,
  },
  roleBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    color: COLORS.white,
  },
  centeredContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 16,
  },
  loadingText: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.5,
    color: COLORS.maroon,
  },
  errorText: {
    fontSize: 13,
    color: COLORS.danger,
    textAlign: 'center',
  },
  scrollContent: {
    padding: 16,
    gap: 16,
    paddingBottom: 32,
  },
  classHeroCard: {
    borderWidth: 1.5,
    borderColor: COLORS.maroonBorder,
    borderRadius: 8,
    padding: 16,
    backgroundColor: COLORS.white,
    shadowColor: COLORS.maroon,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
    gap: 8,
  },
  codeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  codeBadge: {
    backgroundColor: COLORS.maroon,
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 4,
  },
  codeBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
    color: COLORS.white,
  },
  topicCountBadge: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
    color: COLORS.textSecondary,
  },
  className: {
    fontSize: 18,
    fontWeight: '900',
    color: COLORS.textPrimary,
    letterSpacing: 0.5,
  },
  classDescription: {
    fontSize: 12,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
  instructorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  instructorText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1,
    color: COLORS.textPrimary,
  },
  topicCard: {
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 8,
    backgroundColor: COLORS.white,
    overflow: 'hidden',
  },
  topicHeader: {
    padding: 16,
    backgroundColor: COLORS.surfaceAlt,
    borderBottomWidth: 1.5,
    borderBottomColor: COLORS.border,
    gap: 6,
  },
  topicIndexBadge: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.maroon,
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: 3,
  },
  topicIndexText: {
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
    color: COLORS.white,
  },
  topicTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: COLORS.textPrimary,
    letterSpacing: 0.5,
  },
  topicDesc: {
    fontSize: 12,
    color: COLORS.textSecondary,
    lineHeight: 16,
  },
  directMaterialsContainer: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    gap: 6,
  },
  directMaterialLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
    color: COLORS.maroon,
  },
  subtopicsContainer: {
    padding: 14,
    gap: 12,
  },
  subtopicItem: {
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 6,
    padding: 12,
    backgroundColor: COLORS.white,
    gap: 6,
  },
  subtopicTitleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  subtopicIndex: {
    fontSize: 12,
    fontWeight: '900',
    color: COLORS.maroon,
  },
  subtopicTitle: {
    flex: 1,
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  subtopicDesc: {
    fontSize: 11,
    color: COLORS.textSecondary,
    lineHeight: 16,
  },
  materialsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  materialPillWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  editPencilBtn: {
    borderWidth: 1.5,
    borderColor: COLORS.maroonBorder,
    borderRadius: 4,
    padding: 6,
    backgroundColor: COLORS.maroonSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  materialPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1.5,
    borderColor: COLORS.borderDark,
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 4,
    backgroundColor: COLORS.white,
  },
  materialPillPpt: {
    backgroundColor: COLORS.surfaceAlt,
  },
  materialPillVideo: {
    backgroundColor: COLORS.surfaceAlt,
  },
  materialPillPdf: {
    backgroundColor: COLORS.surfaceAlt,
  },
  materialPillText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
    color: COLORS.textPrimary,
    maxWidth: 160,
  },
  emptyCard: {
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderStyle: 'dashed',
    borderRadius: 8,
    padding: 24,
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.surfaceAlt,
  },
  emptyCardText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
});
