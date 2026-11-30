import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { BWInput } from '../components/BWInput';
import { BWButton } from '../components/BWButton';
import { ServerConfigModal } from '../components/ServerConfigModal';
import { COLORS } from '../constants/theme';

export default function LoginScreen() {
  const { user, login, isLoading, isOnline } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showConfigModal, setShowConfigModal] = useState(false);

  // If already logged in, navigate to dashboard
  useEffect(() => {
    if (user) {
      router.replace('/dashboard');
    }
  }, [user]);

  const handleLogin = async () => {
    setErrorMessage(null);

    if (!username.trim() || !password) {
      setErrorMessage('Please enter both username and password.');
      return;
    }

    try {
      await login(username, password);
      router.replace('/dashboard');
    } catch (err: any) {
      setErrorMessage(err.message || 'Invalid credentials or server unavailable.');
    }
  };

  const fillQuickStudent = () => {
    setUsername('juan_delacruz');
    setPassword('Password123!');
    setErrorMessage(null);
  };

  const fillQuickInstructor = () => {
    setUsername('maria_clara');
    setPassword('Password123!');
    setErrorMessage(null);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* Top Bar with Server Status Indicator */}
          <View style={styles.topBar}>
            <TouchableOpacity
              style={styles.serverPill}
              onPress={() => setShowConfigModal(true)}
              activeOpacity={0.7}
            >
              <View
                style={[
                  styles.statusDot,
                  { backgroundColor: isOnline ? '#10B981' : COLORS.textMuted },
                ]}
              />
              <Text style={styles.serverPillText}>
                {isOnline === null
                  ? 'CONNECTING...'
                  : isOnline
                  ? 'SERVER ONLINE'
                  : 'SERVER OFFLINE'}
              </Text>
              <Ionicons name="settings-outline" size={14} color={COLORS.maroon} />
            </TouchableOpacity>
          </View>

          {/* Institutional / Academic Branding */}
          <View style={styles.brandContainer}>
            <View style={styles.logoBadge}>
              <Ionicons name="school" size={40} color={COLORS.maroon} />
            </View>
            <Text style={styles.appTitle}>SIA PORTAL</Text>
            <View style={styles.dividerLine} />
            <Text style={styles.appSubtitle}>
              ACADEMIC INFORMATION MANAGEMENT SYSTEM
            </Text>
          </View>

          {/* Login Form Container */}
          <View style={styles.formCard}>
            <Text style={styles.formHeading}>SIGN IN TO YOUR ACCOUNT</Text>

            {errorMessage && (
              <View style={styles.errorBanner}>
                <Ionicons name="alert-circle" size={18} color={COLORS.maroon} />
                <Text style={styles.errorBannerText}>{errorMessage}</Text>
              </View>
            )}

            <BWInput
              label="Username"
              value={username}
              onChangeText={(text) => {
                setUsername(text);
                if (errorMessage) setErrorMessage(null);
              }}
              placeholder="e.g. juan_delacruz"
              autoComplete="username"
            />

            <BWInput
              label="Password"
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                if (errorMessage) setErrorMessage(null);
              }}
              placeholder="Enter your password"
              isPassword
              autoComplete="password"
            />

            <BWButton
              title="AUTHENTICATE"
              onPress={handleLogin}
              isLoading={isLoading}
              style={styles.loginButton}
            />

            {/* Quick Fill / Demo Accounts Helper */}
            <View style={styles.quickFillContainer}>
              <Text style={styles.quickFillLabel}>DEMO TEST ACCOUNTS</Text>
              <View style={styles.quickFillRow}>
                <TouchableOpacity
                  style={styles.quickFillButton}
                  onPress={fillQuickStudent}
                  activeOpacity={0.7}
                >
                  <Ionicons name="person-outline" size={13} color={COLORS.maroon} />
                  <Text style={styles.quickFillButtonText}>Student (Juan)</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.quickFillButton}
                  onPress={fillQuickInstructor}
                  activeOpacity={0.7}
                >
                  <Ionicons name="briefcase-outline" size={13} color={COLORS.maroon} />
                  <Text style={styles.quickFillButtonText}>Instructor (Maria)</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Registration Navigation */}
          <View style={styles.footerContainer}>
            <Text style={styles.footerText}>{"DON'T HAVE AN ACCOUNT?"}</Text>
            <TouchableOpacity
              onPress={() => router.push('/register')}
              activeOpacity={0.7}
              style={styles.registerLink}
            >
              <Text style={styles.registerLinkText}>CREATE STUDENT PROFILE</Text>
              <Ionicons name="arrow-forward" size={14} color={COLORS.maroon} />
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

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
    backgroundColor: COLORS.white,
  },
  keyboardContainer: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingVertical: 16,
    justifyContent: 'space-between',
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginBottom: 16,
  },
  serverPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 20,
    backgroundColor: COLORS.white,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  serverPillText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
    color: COLORS.textPrimary,
  },
  brandContainer: {
    alignItems: 'center',
    marginVertical: 12,
  },
  logoBadge: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 2,
    borderColor: COLORS.maroon,
    backgroundColor: COLORS.maroonSurface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  appTitle: {
    fontSize: 26,
    fontWeight: '900',
    letterSpacing: 3,
    color: COLORS.maroonDark,
    textAlign: 'center',
  },
  dividerLine: {
    width: 48,
    height: 2.5,
    backgroundColor: COLORS.maroon,
    marginVertical: 8,
    borderRadius: 2,
  },
  appSubtitle: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1.5,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  formCard: {
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.borderLight,
    borderRadius: 12,
    padding: 20,
    marginVertical: 16,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 10,
    elevation: 3,
  },
  formHeading: {
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 1.5,
    color: COLORS.textPrimary,
    marginBottom: 16,
    textAlign: 'center',
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.maroonSurface,
    borderWidth: 1,
    borderColor: COLORS.maroonBorder,
    borderRadius: 6,
    padding: 10,
    marginBottom: 16,
    gap: 8,
  },
  errorBannerText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.maroonDark,
  },
  loginButton: {
    marginTop: 8,
  },
  quickFillContainer: {
    marginTop: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  quickFillLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
    color: COLORS.textMuted,
    marginBottom: 8,
    textAlign: 'center',
  },
  quickFillRow: {
    flexDirection: 'row',
    gap: 8,
  },
  quickFillButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 6,
    backgroundColor: COLORS.surfaceAlt,
  },
  quickFillButtonText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  footerContainer: {
    alignItems: 'center',
    paddingVertical: 16,
    gap: 8,
  },
  footerText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    color: COLORS.textSecondary,
  },
  registerLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 4,
  },
  registerLinkText: {
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 1,
    color: COLORS.maroon,
    textDecorationLine: 'underline',
  },
});
