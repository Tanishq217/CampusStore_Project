import { Stack, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { supabase } from '../../utils/supabase';

type AuthMode = 'signup' | 'signin';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function SignupScreen() {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>('signup');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [formError, setFormError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const switchMode = (nextMode: AuthMode) => {
    if (nextMode === mode || submitting) return;
    setMode(nextMode);
    setPassword('');
    setConfirmPassword('');
    setFormError('');
    setStatusMessage('');
  };

  const handleSubmit = async () => {
    if (submitting) return;

    setFormError('');
    setStatusMessage('');

    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();

    if (mode === 'signup' && trimmedName.length === 0) {
      setFormError('Please enter your full name.');
      return;
    }

    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setFormError('Please enter a valid email address.');
      return;
    }

    if (password.length === 0) {
      setFormError('Please enter your password.');
      return;
    }

    if (mode === 'signup') {
      if (password.length < 8) {
        setFormError('Password must be at least 8 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setFormError('Passwords do not match.');
        return;
      }
    }

    if (!supabase) {
      setFormError('Supabase is not configured. Check your .env file.');
      return;
    }

    setSubmitting(true);

    try {
      if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email: trimmedEmail,
          password,
          options: {
            data: {
              full_name: trimmedName,
            },
          },
        });

        if (error) {
          setFormError(error.message);
          return;
        }

        setPassword('');
        setConfirmPassword('');

        if (data.session) {
          router.replace('/profile');
        } else {
          setStatusMessage(
            'Account created, but no active session was returned. Please check your email to confirm your account before signing in.'
          );
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: trimmedEmail,
          password,
        });

        if (error) {
          setFormError(error.message);
          return;
        }

        if (!data.session) {
          setFormError('Sign in succeeded without an active session. Please verify your email and try again.');
          return;
        }

        setPassword('');
        setConfirmPassword('');
        router.replace('/profile');
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Network error. Please try again.';
      setFormError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
      <StatusBar style="light" />
      <Stack.Screen
        options={{
          title: mode === 'signup' ? 'Create Account' : 'Sign In',
        }}
      />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <View style={styles.card}>
            <Text style={styles.heading}>
              {mode === 'signup' ? 'Join CampusStore' : 'Welcome back'}
            </Text>
            <Text style={styles.subheading}>
              {mode === 'signup'
                ? 'Create a campus account using your email.'
                : 'Sign in with your CampusStore email and password.'}
            </Text>

            <View style={styles.modeSwitch} accessibilityRole="tablist">
              <Pressable
                style={[
                  styles.modeTab,
                  mode === 'signup' && styles.modeTabActive,
                ]}
                onPress={() => switchMode('signup')}
                disabled={submitting}
                accessibilityRole="tab"
                accessibilityState={{ selected: mode === 'signup' }}
                accessibilityLabel="Sign Up mode">
                <Text
                  style={[
                    styles.modeTabText,
                    mode === 'signup' && styles.modeTabTextActive,
                  ]}>
                  Sign Up
                </Text>
              </Pressable>

              <Pressable
                style={[
                  styles.modeTab,
                  mode === 'signin' && styles.modeTabActive,
                ]}
                onPress={() => switchMode('signin')}
                disabled={submitting}
                accessibilityRole="tab"
                accessibilityState={{ selected: mode === 'signin' }}
                accessibilityLabel="Sign In mode">
                <Text
                  style={[
                    styles.modeTabText,
                    mode === 'signin' && styles.modeTabTextActive,
                  ]}>
                  Sign In
                </Text>
              </Pressable>
            </View>

            {mode === 'signup' && (
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Full Name</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Tanishq Singh"
                  placeholderTextColor="#94A3B8"
                  value={fullName}
                  onChangeText={setFullName}
                  editable={!submitting}
                  autoCapitalize="words"
                  autoCorrect={false}
                  returnKeyType="next"
                  accessibilityLabel="Full name"
                />
              </View>
            )}

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Email</Text>
              <TextInput
                style={styles.input}
                placeholder="student@campus.edu"
                placeholderTextColor="#94A3B8"
                value={email}
                onChangeText={setEmail}
                editable={!submitting}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="next"
                accessibilityLabel="Email address"
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Password</Text>
              <TextInput
                style={styles.input}
                placeholder={
                  mode === 'signup' ? 'At least 8 characters' : 'Enter your password'
                }
                placeholderTextColor="#94A3B8"
                value={password}
                onChangeText={setPassword}
                editable={!submitting}
                secureTextEntry
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType={mode === 'signup' ? 'next' : 'done'}
                accessibilityLabel="Password"
              />
            </View>

            {mode === 'signup' && (
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Confirm Password</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Re-enter your password"
                  placeholderTextColor="#94A3B8"
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  editable={!submitting}
                  secureTextEntry
                  autoCapitalize="none"
                  autoCorrect={false}
                  returnKeyType="done"
                  accessibilityLabel="Confirm password"
                />
              </View>
            )}

            {!!formError && (
              <View style={styles.errorBanner} accessibilityLiveRegion="polite">
                <Text style={styles.errorText}>{formError}</Text>
              </View>
            )}

            {!!statusMessage && (
              <View style={styles.infoBanner} accessibilityLiveRegion="polite">
                <Text style={styles.infoText}>{statusMessage}</Text>
              </View>
            )}

            <Pressable
              style={({ pressed }) => [
                styles.submitBtn,
                submitting && styles.submitBtnDisabled,
                pressed && !submitting && styles.submitBtnPressed,
              ]}
              onPress={handleSubmit}
              disabled={submitting}
              accessibilityRole="button"
              accessibilityLabel={
                mode === 'signup' ? 'Create Account' : 'Sign In'
              }>
              {submitting ? (
                <View style={styles.loadingRow}>
                  <ActivityIndicator size="small" color="#FFFFFF" />
                  <Text style={styles.submitBtnText}>
                    {mode === 'signup' ? 'Creating account...' : 'Signing in...'}
                  </Text>
                </View>
              ) : (
                <Text style={styles.submitBtnText}>
                  {mode === 'signup' ? 'Create Account' : 'Sign In'}
                </Text>
              )}
            </Pressable>

            <Pressable
              style={styles.backLink}
              onPress={() => router.back()}
              disabled={submitting}
              accessibilityRole="button"
              accessibilityLabel="Back to store">
              <Text style={styles.backLinkText}>Back to Store</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  flex: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  heading: {
    fontSize: 22,
    fontWeight: '700',
    color: '#0F172A',
  },
  subheading: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 4,
    marginBottom: 18,
  },
  modeSwitch: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: 10,
    padding: 4,
    marginBottom: 18,
  },
  modeTab: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 8,
    alignItems: 'center',
  },
  modeTabActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 2,
  },
  modeTabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748B',
  },
  modeTabTextActive: {
    color: '#1E3A8A',
  },
  fieldGroup: {
    marginBottom: 14,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#334155',
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 14,
    height: 48,
    fontSize: 15,
    color: '#0F172A',
  },
  errorBanner: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 10,
    padding: 12,
    marginTop: 4,
    marginBottom: 12,
  },
  errorText: {
    fontSize: 13,
    color: '#B91C1C',
    fontWeight: '500',
  },
  infoBanner: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderRadius: 10,
    padding: 12,
    marginTop: 4,
    marginBottom: 12,
  },
  infoText: {
    fontSize: 13,
    color: '#1E3A8A',
    fontWeight: '500',
  },
  submitBtn: {
    backgroundColor: '#1E3A8A',
    borderRadius: 12,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  submitBtnDisabled: {
    opacity: 0.7,
  },
  submitBtnPressed: {
    backgroundColor: '#172554',
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  submitBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  backLink: {
    alignItems: 'center',
    paddingVertical: 14,
    marginTop: 4,
  },
  backLinkText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#475569',
  },
});
