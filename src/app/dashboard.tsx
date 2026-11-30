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
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { BWButton } from '../components/BWButton';
import { ServerConfigModal } from '../components/ServerConfigModal';
import { StudentProfile, InstructorProfile } from '../types/auth';
import { ClassItem } from '../types/curriculum';
import { fetchClasses } from '../services/api';
import { COLORS } from '../constants/theme';

type TabType = 'classes' | 'profile';

export default function DashboardScreen() {
  const { user, logout, serverUrl } = useAuth();

  const [activeTab, setActiveTab] = useState<TabType>('classes');
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showConfigModal, setShowConfigModal] = useState(false);

  const loadClasses = useCallback(async () => {
    try {
      setErrorMessage(null);
      const data = await fetchClasses();
      setClasses(data);
    } catch (err: any) {
      setErrorMessage(err.message || 'Could not load classes.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let ignore = false;
    if (!user) return;

    const execute = async () => {
      try {
        const data = await fetchClasses();
        if (!ignore) {
          setClasses(data);
          setErrorMessage(null);
        }
      } catch (err: any) {
        if (!ignore) {
          setErrorMessage(err.message || 'Could not load classes.');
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
  }, [user]);

  if (!user) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>SESSION EXPIRED</Text>
          <BWButton title="GO TO LOGIN" onPress={() => router.replace('/')} />
        </View>
      </SafeAreaView>
    );
  }

  const profile = user.profile;
  const firstName = (profile as any)?.first_name || '';
  const middleName = (profile as any)?.middle_name || '';
  const surname = (profile as any)?.surname || '';
  const birthday = (profile as any)?.birthday || '';
  const address = (profile as any)?.address || '';
  const studentNo = user.role === 'student' ? (profile as StudentProfile)?.student_no : null;
  const instructorIdNo = user.role === 'instructor' ? (profile as InstructorProfile)?.id_no : null;

  const getFullName = () => {
    const parts = [firstName, middleName, surname].filter(Boolean);
    return parts.length > 0 ? parts.join(' ') : user.username;
  };

  const getInitials = () => {
    if (firstName && surname) {
      return `${firstName[0]}${surname[0]}`.toUpperCase();
    }
    return user.username.slice(0, 2).toUpperCase();
  };

  const handleLogout = () => {
    logout();
    router.replace('/');
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadClasses();
  };

  const navigateToClass = (classItem: ClassItem) => {
    router.push({
      pathname: '/class-details',
      params: { id: String(classItem.class_id) },
    });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Top Header Bar */}
      <View style={styles.headerBar}>
        <View style={styles.brandGroup}>
          <Ionicons name="school" size={24} color={COLORS.maroon} />
          <Text style={styles.headerTitle}>SIA PORTAL</Text>
        </View>
        <View style={styles.headerRight}>
          <View style={styles.roleBadge}>
            <Text style={styles.roleBadgeText}>{user.role.toUpperCase()}</Text>
          </View>
        </View>
      </View>

      {/* Main Tab Content */}
      <View style={styles.contentContainer}>
        {activeTab === 'classes' ? (
          // ================= TAB 1: ENROLLED CLASSES =================
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.maroon]} />
            }
          >
            {/* Student/Instructor Welcome Subheader */}
            <View style={styles.welcomeCard}>
              <View style={styles.welcomeTextGroup}>
                <Text style={styles.welcomeSubtitle}>LOGGED IN AS</Text>
                <Text style={styles.welcomeName}>{getFullName()}</Text>
              </View>
              {studentNo && (
                <View style={styles.idChip}>
                  <Text style={styles.idChipText}>NO: {studentNo}</Text>
                </View>
              )}
              {instructorIdNo && (
                <View style={styles.idChip}>
                  <Text style={styles.idChipText}>ID: {instructorIdNo}</Text>
                </View>
              )}
            </View>

            {/* Section Header */}
            <View style={styles.sectionHeaderRow}>
              <View style={styles.sectionTitleGroup}>
                <Ionicons name="book-outline" size={18} color={COLORS.maroon} />
                <Text style={styles.sectionTitle}>MY ENROLLED CLASSES</Text>
              </View>
              <Text style={styles.itemCountText}>
                {classes.length} {classes.length === 1 ? 'COURSE' : 'COURSES'}
              </Text>
            </View>

            {loading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={COLORS.maroon} />
                <Text style={styles.loadingText}>LOADING CLASSES...</Text>
              </View>
            ) : errorMessage ? (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle-outline" size={32} color={COLORS.danger} />
                <Text style={styles.errorBoxText}>{errorMessage}</Text>
                <BWButton title="RELOAD CLASSES" onPress={loadClasses} />
              </View>
            ) : classes.length > 0 ? (
              classes.map((c) => (
                <TouchableOpacity
                  key={c.class_id}
                  style={styles.classCard}
                  activeOpacity={0.85}
                  onPress={() => navigateToClass(c)}
                >
                  <View style={styles.classCardTop}>
                    <View style={styles.classCodeBadge}>
                      <Text style={styles.classCodeText}>
                        {c.class_code || `COURSE #${c.class_id}`}
                      </Text>
                    </View>
                    <View style={styles.activeTag}>
                      <View style={styles.activeDot} />
                      <Text style={styles.activeTagText}>ACTIVE</Text>
                    </View>
                  </View>

                  <Text style={styles.classCardTitle}>{c.class_name}</Text>
                  {c.class_description ? (
                    <Text style={styles.classCardDescription} numberOfLines={2}>
                      {c.class_description}
                    </Text>
                  ) : null}

                  <View style={styles.classCardFooter}>
                    <View style={styles.instructorInfo}>
                      <Ionicons name="person-circle-outline" size={16} color={COLORS.maroon} />
                      <Text style={styles.instructorInfoText}>
                        {c.instructor_name || 'Prof. Maria Clara'}
                      </Text>
                    </View>

                    <View style={styles.openBtnRow}>
                      <Text style={styles.openBtnText}>VIEW TOPICS & SLIDES</Text>
                      <Ionicons name="arrow-forward" size={14} color={COLORS.maroon} />
                    </View>
                  </View>
                </TouchableOpacity>
              ))
            ) : (
              <View style={styles.emptyClassesCard}>
                <Ionicons name="folder-open-outline" size={36} color={COLORS.textMuted} />
                <Text style={styles.emptyClassesTitle}>NO CLASSES ENROLLED</Text>
                <Text style={styles.emptyClassesDesc}>
                  Classes and topics posted by your instructor will appear here.
                </Text>
              </View>
            )}
          </ScrollView>
        ) : (
          // ================= TAB 2: PROFILE & SETTINGS =================
          <ScrollView contentContainerStyle={styles.scrollContent}>
            {/* Profile Summary Card */}
            <View style={styles.profileCard}>
              <View style={styles.avatarCircle}>
                <Text style={styles.avatarText}>{getInitials()}</Text>
              </View>

              <Text style={styles.fullNameText}>{getFullName()}</Text>
              <Text style={styles.usernameHandle}>@{user.username}</Text>

              <View style={styles.badgeRow}>
                {studentNo && (
                  <View style={styles.idBadge}>
                    <Ionicons name="card-outline" size={14} color={COLORS.maroon} />
                    <Text style={styles.idBadgeText}>STUDENT NO: {studentNo}</Text>
                  </View>
                )}

                {instructorIdNo && (
                  <View style={styles.idBadge}>
                    <Ionicons name="card-outline" size={14} color={COLORS.maroon} />
                    <Text style={styles.idBadgeText}>INSTRUCTOR ID: {instructorIdNo}</Text>
                  </View>
                )}
              </View>
            </View>

            {/* Detailed Account Specs */}
            <View style={styles.sectionCard}>
              <View style={styles.sectionHeader}>
                <Ionicons name="person-circle-outline" size={18} color={COLORS.maroon} />
                <Text style={styles.sectionTitleText}>ACCOUNT PROFILE SPECIFICATIONS</Text>
              </View>

              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>SYSTEM USER ID</Text>
                <Text style={styles.infoValue}>#{user.user_id}</Text>
              </View>

              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>DESIGNATED ROLE</Text>
                <Text style={styles.infoValue}>{user.role.toUpperCase()}</Text>
              </View>

              {birthday ? (
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>DATE OF BIRTH</Text>
                  <Text style={styles.infoValue}>{birthday}</Text>
                </View>
              ) : null}

              {address ? (
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>ADDRESS</Text>
                  <Text style={styles.infoValue}>{address}</Text>
                </View>
              ) : null}

              {user.created_at && (
                <View style={[styles.infoRow, { borderBottomWidth: 0 }]}>
                  <Text style={styles.infoLabel}>REGISTERED DATE</Text>
                  <Text style={styles.infoValue}>
                    {new Date(user.created_at).toLocaleDateString()}
                  </Text>
                </View>
              )}
            </View>

            {/* Backend Connectivity Card */}
            <View style={styles.sectionCard}>
              <View style={styles.sectionHeader}>
                <Ionicons name="server-outline" size={18} color={COLORS.maroon} />
                <Text style={styles.sectionTitleText}>SESSION CONNECTIVITY</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>BACKEND ENDPOINT</Text>
                <Text style={styles.infoValue} numberOfLines={1}>
                  {serverUrl}
                </Text>
              </View>
              <View style={[styles.infoRow, { borderBottomWidth: 0 }]}>
                <Text style={styles.infoLabel}>DB LAYER</Text>
                <Text style={styles.infoValue}>MySQL 8.0 (Active Pool)</Text>
              </View>

              <View style={styles.configBtnWrapper}>
                <BWButton
                  title="CONFIGURE SERVER URL"
                  variant="secondary"
                  onPress={() => setShowConfigModal(true)}
                  icon={<Ionicons name="settings-outline" size={16} color={COLORS.maroon} />}
                />
              </View>
            </View>

            {/* Actions */}
            <View style={styles.actionsContainer}>
              <BWButton
                title="TERMINATE SESSION (SIGN OUT)"
                variant="secondary"
                onPress={handleLogout}
                icon={<Ionicons name="log-out-outline" size={18} color={COLORS.maroon} />}
              />
            </View>
          </ScrollView>
        )}
      </View>

      {/* Persistent Bottom Navigation Bar */}
      <View style={styles.bottomNavBar}>
        <TouchableOpacity
          style={[
            styles.navTab,
            activeTab === 'classes' && styles.navTabActive,
          ]}
          onPress={() => setActiveTab('classes')}
          activeOpacity={0.7}
        >
          <Ionicons
            name={activeTab === 'classes' ? 'book' : 'book-outline'}
            size={20}
            color={activeTab === 'classes' ? COLORS.white : COLORS.textSecondary}
          />
          <Text
            style={[
              styles.navTabText,
              activeTab === 'classes' && styles.navTabTextActive,
            ]}
          >
            ENROLLED CLASSES
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.navTab,
            activeTab === 'profile' && styles.navTabActive,
          ]}
          onPress={() => setActiveTab('profile')}
          activeOpacity={0.7}
        >
          <Ionicons
            name={activeTab === 'profile' ? 'person' : 'person-outline'}
            size={20}
            color={activeTab === 'profile' ? COLORS.white : COLORS.textSecondary}
          />
          <Text
            style={[
              styles.navTabText,
              activeTab === 'profile' && styles.navTabTextActive,
            ]}
          >
            PROFILE & SETTINGS
          </Text>
        </TouchableOpacity>
      </View>

      {/* Server Config Modal */}
      <ServerConfigModal
        visible={showConfigModal}
        onClose={() => setShowConfigModal(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    gap: 16,
  },
  emptyText: {
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 2,
    color: COLORS.textPrimary,
  },
  headerBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1.5,
    borderBottomColor: COLORS.border,
    backgroundColor: COLORS.white,
  },
  brandGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 2,
    color: COLORS.maroon,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  roleBadge: {
    backgroundColor: COLORS.maroon,
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 4,
  },
  roleBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
    color: COLORS.white,
  },
  contentContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    padding: 16,
    gap: 16,
    paddingBottom: 24,
  },
  welcomeCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 6,
    padding: 12,
    backgroundColor: COLORS.surfaceAlt,
  },
  welcomeTextGroup: {
    gap: 2,
  },
  welcomeSubtitle: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
    color: COLORS.textSecondary,
  },
  welcomeName: {
    fontSize: 14,
    fontWeight: '900',
    color: COLORS.textPrimary,
  },
  idChip: {
    backgroundColor: COLORS.maroon,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 4,
  },
  idChipText: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.white,
    letterSpacing: 0.5,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  sectionTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1,
    color: COLORS.textPrimary,
  },
  itemCountText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
    color: COLORS.textSecondary,
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    gap: 12,
  },
  loadingText: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.5,
    color: COLORS.maroon,
  },
  errorBox: {
    borderWidth: 1.5,
    borderColor: COLORS.danger,
    borderRadius: 6,
    padding: 16,
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.dangerSurface,
  },
  errorBoxText: {
    fontSize: 12,
    color: COLORS.danger,
    textAlign: 'center',
  },
  classCard: {
    borderWidth: 1.5,
    borderColor: COLORS.border,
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
  classCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  classCodeBadge: {
    backgroundColor: COLORS.maroon,
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 4,
  },
  classCodeText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
    color: COLORS.white,
  },
  activeTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1,
    borderColor: COLORS.maroonBorder,
    backgroundColor: COLORS.maroonSurface,
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: 4,
  },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.maroon,
  },
  activeTagText: {
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.5,
    color: COLORS.maroon,
  },
  classCardTitle: {
    fontSize: 17,
    fontWeight: '900',
    color: COLORS.textPrimary,
    letterSpacing: 0.5,
    marginTop: 2,
  },
  classCardDescription: {
    fontSize: 12,
    color: COLORS.textSecondary,
    lineHeight: 16,
  },
  classCardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  instructorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  instructorInfoText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  openBtnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  openBtnText: {
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.8,
    color: COLORS.maroon,
  },
  emptyClassesCard: {
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderStyle: 'dashed',
    borderRadius: 8,
    padding: 32,
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.surfaceAlt,
  },
  emptyClassesTitle: {
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 1,
    color: COLORS.textPrimary,
  },
  emptyClassesDesc: {
    fontSize: 11,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 16,
  },
  profileCard: {
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 8,
    padding: 24,
    alignItems: 'center',
    shadowColor: COLORS.maroon,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  avatarCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.maroon,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  avatarText: {
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: 2,
    color: COLORS.white,
  },
  fullNameText: {
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 1,
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  usernameHandle: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginTop: 2,
    marginBottom: 14,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  idBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1.5,
    borderColor: COLORS.maroonBorder,
    backgroundColor: COLORS.maroonSurface,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 4,
  },
  idBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
    color: COLORS.maroon,
  },
  sectionCard: {
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 8,
    padding: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  sectionTitleText: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1,
    color: COLORS.maroon,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  infoLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    color: COLORS.textSecondary,
  },
  infoValue: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  configBtnWrapper: {
    marginTop: 12,
  },
  actionsContainer: {
    marginTop: 8,
    marginBottom: 16,
  },
  bottomNavBar: {
    flexDirection: 'row',
    borderTopWidth: 1.5,
    borderTopColor: COLORS.border,
    backgroundColor: COLORS.white,
    paddingHorizontal: 8,
    paddingTop: 8,
    paddingBottom: 8,
    gap: 8,
  },
  navTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    backgroundColor: COLORS.white,
  },
  navTabActive: {
    backgroundColor: COLORS.maroon,
    borderColor: COLORS.maroonDark,
  },
  navTabText: {
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.8,
    color: COLORS.textSecondary,
  },
  navTabTextActive: {
    color: COLORS.white,
  },
});
