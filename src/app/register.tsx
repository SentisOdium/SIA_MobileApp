import React, { useState, useCallback } from 'react';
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
import { BWInput } from '../components/BWInput';
import { BWButton } from '../components/BWButton';
import { registerStudent } from '../services/api';
import { COLORS } from '../constants/theme';

export default function RegisterScreen() {
  const [form, setForm] = useState({
    username: '',
    password: '',
    first_name: '',
    middle_name: '',
    surname: '',
    student_no: '',
    birthday: '2003-01-01',
    address: 'Manila, Philippines',
  });

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const updateField = useCallback((key: string, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrorMessage((prev) => (prev ? null : prev));
  }, []);

  const handleRegister = async () => {
    setErrorMessage(null);
    setSuccessMessage(null);

    if (
      !form.username.trim() ||
      !form.password ||
      !form.first_name.trim() ||
      !form.surname.trim() ||
      !form.student_no.trim() ||
      !form.birthday.trim()
    ) {
      setErrorMessage('Please fill in all required fields marked with *');
      return;
    }

    setIsLoading(true);
    try {
      await registerStudent({
        username: form.username.trim(),
        password: form.password,
        first_name: form.first_name.trim(),
        middle_name: form.middle_name.trim() || undefined,
        surname: form.surname.trim(),
        student_no: form.student_no.trim(),
        birthday: form.birthday.trim(),
        address: form.address.trim(),
      });

      setSuccessMessage('Student registered successfully! Redirecting to login...');
      setTimeout(() => {
        router.replace('/');
      }, 1500);
    } catch (err: any) {
      setErrorMessage(err.message || 'Registration failed.');
    } finally {
      setIsLoading(false);
    }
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
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity
              onPress={() => router.back()}
              style={styles.backButton}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Ionicons name="arrow-back" size={22} color={COLORS.maroon} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>STUDENT REGISTRATION</Text>
            <View style={{ width: 22 }} />
          </View>

          <View style={styles.card}>
            <Text style={styles.subtitle}>
              ENROLL A NEW STUDENT PROFILE INTO LMS
            </Text>

            {errorMessage && (
              <View style={styles.alertBanner}>
                <Ionicons name="alert-circle" size={18} color={COLORS.maroon} />
                <Text style={styles.alertBannerText}>{errorMessage}</Text>
              </View>
            )}

            {successMessage && (
              <View style={[styles.alertBanner, styles.alertSuccess]}>
                <Ionicons name="checkmark-circle" size={18} color="#059669" />
                <Text style={[styles.alertBannerText, styles.alertSuccessText]}>
                  {successMessage}
                </Text>
              </View>
            )}

            <BWInput
              label="Student No. *"
              value={form.student_no}
              onChangeText={(text) => updateField('student_no', text)}
              placeholder="e.g. 2026-00202"
              autoCapitalize="none"
              autoComplete="off"
            />

            <BWInput
              label="First Name *"
              value={form.first_name}
              onChangeText={(text) => updateField('first_name', text)}
              placeholder="e.g. Carlos"
              autoCapitalize="words"
              autoComplete="off"
            />

            <BWInput
              label="Middle Name"
              value={form.middle_name}
              onChangeText={(text) => updateField('middle_name', text)}
              placeholder="e.g. Andres"
              autoCapitalize="words"
              autoComplete="off"
            />

            <BWInput
              label="Surname *"
              value={form.surname}
              onChangeText={(text) => updateField('surname', text)}
              placeholder="e.g. Santos"
              autoCapitalize="words"
              autoComplete="off"
            />

            <BWInput
              label="Birthday (YYYY-MM-DD) *"
              value={form.birthday}
              onChangeText={(text) => updateField('birthday', text)}
              placeholder="2003-01-01"
              autoCapitalize="none"
              autoComplete="off"
            />

            <BWInput
              label="Address"
              value={form.address}
              onChangeText={(text) => updateField('address', text)}
              placeholder="City, Philippines"
              autoCapitalize="words"
              autoComplete="off"
            />

            <View style={styles.divider} />

            <BWInput
              label="Username *"
              value={form.username}
              onChangeText={(text) => updateField('username', text)}
              placeholder="e.g. carlos_santos"
              autoCapitalize="none"
              autoComplete="off"
            />

            <BWInput
              label="Password *"
              value={form.password}
              onChangeText={(text) => updateField('password', text)}
              placeholder="Minimum 6 characters"
              isPassword
              autoCapitalize="none"
              autoComplete="off"
            />

            <BWButton
              title="REGISTER ACCOUNT"
              onPress={handleRegister}
              isLoading={isLoading}
              style={{ marginTop: 8 }}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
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
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 16,
    borderBottomWidth: 1.5,
    borderBottomColor: COLORS.borderLight,
    marginBottom: 16,
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 1.5,
    color: COLORS.textPrimary,
  },
  card: {
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.borderLight,
    borderRadius: 12,
    padding: 20,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 10,
    elevation: 3,
  },
  subtitle: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    color: COLORS.textSecondary,
    marginBottom: 16,
    textAlign: 'center',
  },
  alertBanner: {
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
  alertSuccess: {
    backgroundColor: '#ECFDF5',
    borderColor: '#A7F3D0',
  },
  alertBannerText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.maroonDark,
  },
  alertSuccessText: {
    color: '#065F46',
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.borderLight,
    marginVertical: 16,
  },
});
