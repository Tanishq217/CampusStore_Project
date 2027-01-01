import type { User } from '@supabase/supabase-js';
import { Stack, useFocusEffect, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useCart } from '@/context/CartContext';
import { supabase } from '../../utils/supabase';

function getInitials(name: string, email?: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  if (parts.length === 1 && parts[0].length > 0) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  if (email && email.length > 0) {
    return email.slice(0, 2).toUpperCase();
  }
  return 'CS';
}

function formatCreatedAt(value?: string): string {
  if (!value) return 'Unavailable';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return 'Unavailable';
  return parsed.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export default function ProfileScreen() {
  const router = useRouter();
  const { clearCart } = useCart();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorKind, setErrorKind] = useState<'none' | 'config' | 'session' | 'network'>('none');
  const [errorMessage, setErrorMessage] = useState('');
  const [logoutError, setLogoutError] = useState('');
  const [signingOut, setSigningOut] = useState(false);
  const [reloadTick, setReloadTick] = useState(0);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      async function loadProfile() {
        setLoading(true);
        setErrorKind('none');
        setErrorMessage('');
        setLogoutError('');
        setUser(null);

        if (!supabase) {
          if (!active) return;
          setErrorKind('config');
          setErrorMessage('Supabase is not configured. Check your .env file.');
          setLoading(false);
          return;
        }

        try {
          const { data: sessionData, error: sessionError } =
            await supabase.auth.getSession();

          if (!active) return;

          if (sessionError) {
            setErrorKind('session');
            setErrorMessage(sessionError.message);
            setLoading(false);
            return;
          }

          if (!sessionData.session) {
            setLoading(false);
            router.replace('/signup');
            return;
          }

          const { data: userData, error: userError } = await supabase.auth.getUser();

          if (!active) return;

          if (userError || !userData.user) {
            const message = userError?.message ?? 'Session is no longer valid.';
            const isAuthIssue =
              userError?.status === 401 ||
              userError?.status === 403 ||
              /jwt|session|token|expired|invalid/i.test(message);

            setErrorKind(isAuthIssue ? 'session' : 'network');
            setErrorMessage(message);
            setLoading(false);
            return;
          }

          setUser(userData.user);
          setLoading(false);
        } catch (err) {
          if (!active) return;
          setErrorKind('network');
          setErrorMessage(
            err instanceof Error
              ? err.message
              : 'Unable to reach CampusStore authentication.'
          );
          setLoading(false);
        }
      }

      void loadProfile();

      return () => {
        active = false;
      };
    }, [reloadTick, router])
  );

  const handleSignOut = async () => {
    if (signingOut || !supabase) return;
    setSigningOut(true);
    setLogoutError('');

    try {
      const { error } = await supabase.auth.signOut({ scope: 'local' });
      if (error) {
        setLogoutError(error.message);
        return;
      }

      setUser(null);
      clearCart();
      router.replace('/signup');
    } catch (err) {
      setLogoutError(
        err instanceof Error ? err.message : 'Unable to sign out. Please try again.'
      );
    } finally {
      setSigningOut(false);
    }
  };

  const rawName =
    typeof user?.user_metadata?.full_name === 'string'
      ? user.user_metadata.full_name.trim()
      : '';
  const displayName = rawName || 'Campus Student';
  const emailText = user?.email ?? 'No email available';
  const initials = getInitials(rawName, user?.email);
  const memberSince = formatCreatedAt(user?.created_at);

  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
      <StatusBar style="light" />
      <Stack.Screen options={{ title: 'Account Profile' }} />

      {loading ? (
        <View style={styles.centeredBox}>
          <ActivityIndicator size="small" color="#1E3A8A" />
          <Text style={styles.statusText}>Checking your session...</Text>
        </View>
      ) : errorKind !== 'none' ? (
        <View style={styles.centeredBox}>
          <View style={styles.errorCard}>
            <Text style={styles.errorTitle}>
              {errorKind === 'config'
                ? 'Configuration missing'
                : errorKind === 'session'
                  ? 'Session expired or invalid'
                  : 'Could not verify profile'}
            </Text>
            <Text style={styles.errorBody}>{errorMessage}</Text>

            <View style={styles.actionRow}>
              {errorKind === 'network' && (
                <Pressable
                  style={({ pressed }) => [
                    styles.primaryBtn,
                    pressed && styles.primaryBtnPressed,
                  ]}
                  onPress={() => setReloadTick((prev) => prev + 1)}
                  accessibilityRole="button"
                  accessibilityLabel="Retry loading profile">
                  <Text style={styles.primaryBtnText}>Retry</Text>
                </Pressable>
              )}

              {errorKind !== 'config' && (
                <Pressable
                  style={({ pressed }) => [
                    errorKind === 'network' ? styles.secondaryBtn : styles.primaryBtn,
                    pressed && styles.pressed,
                  ]}
                  onPress={() => router.replace('/signup')}
                  accessibilityRole="button"
                  accessibilityLabel="Go to sign in">
                  <Text
                    style={
                      errorKind === 'network'
                        ? styles.secondaryBtnText
                        : styles.primaryBtnText
                    }>
                    Sign In
                  </Text>
                </Pressable>
              )}
            </View>
          </View>
        </View>
      ) : user ? (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}>
          <View style={styles.profileCard}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initials}</Text>
            </View>
            <Text style={styles.name}>{displayName}</Text>
            <Text style={styles.email}>{emailText}</Text>

            <View style={styles.divider} />

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Member Since</Text>
              <Text style={styles.detailValue}>{memberSince}</Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Account Status</Text>
              <Text style={styles.detailValue}>Signed In</Text>
            </View>
          </View>

          {!!logoutError && (
            <View style={styles.logoutErrorBox} accessibilityLiveRegion="polite">
              <Text style={styles.logoutErrorText}>{logoutError}</Text>
            </View>
          )}

          <Pressable
            style={({ pressed }) => [
              styles.homeBtn,
              pressed && styles.primaryBtnPressed,
            ]}
            onPress={() => router.replace('/')}
            disabled={signingOut}
            accessibilityRole="button"
            accessibilityLabel="Browse store">
            <Text style={styles.primaryBtnText}>Browse CampusStore</Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.logoutBtn,
              signingOut && styles.disabledBtn,
              pressed && !signingOut && styles.logoutBtnPressed,
            ]}
            onPress={handleSignOut}
            disabled={signingOut}
            accessibilityRole="button"
            accessibilityLabel="Sign out">
            {signingOut ? (
              <View style={styles.loadingRow}>
                <ActivityIndicator size="small" color="#DC2626" />
                <Text style={styles.logoutBtnText}>Signing out...</Text>
              </View>
            ) : (
              <Text style={styles.logoutBtnText}>Sign Out</Text>
            )}
          </Pressable>
        </ScrollView>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  centeredBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    gap: 10,
  },
  statusText: {
    fontSize: 14,
    color: '#475569',
  },
  errorCard: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
  },
  errorTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#991B1B',
    marginBottom: 6,
  },
  errorBody: {
    fontSize: 13,
    color: '#475569',
    textAlign: 'center',
    marginBottom: 18,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    gap: 14,
  },
  profileCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  avatarText: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1E3A8A',
  },
  name: {
    fontSize: 22,
    fontWeight: '700',
    color: '#0F172A',
  },
  email: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 4,
  },
  divider: {
    width: '100%',
    height: 1,
    backgroundColor: '#E2E8F0',
    marginVertical: 20,
  },
  detailRow: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  detailLabel: {
    fontSize: 14,
    color: '#64748B',
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
  },
  logoutErrorBox: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 10,
    padding: 12,
  },
  logoutErrorText: {
    fontSize: 13,
    color: '#B91C1C',
    textAlign: 'center',
  },
  homeBtn: {
    backgroundColor: '#1E3A8A',
    borderRadius: 12,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutBtn: {
    borderWidth: 1,
    borderColor: '#DC2626',
    backgroundColor: '#FEF2F2',
    borderRadius: 12,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutBtnPressed: {
    backgroundColor: '#FEE2E2',
  },
  disabledBtn: {
    opacity: 0.7,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logoutBtnText: {
    color: '#DC2626',
    fontSize: 15,
    fontWeight: '700',
  },
  primaryBtn: {
    backgroundColor: '#1E3A8A',
    borderRadius: 10,
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  primaryBtnPressed: {
    backgroundColor: '#172554',
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  secondaryBtn: {
    borderWidth: 1,
    borderColor: '#1E3A8A',
    borderRadius: 10,
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  secondaryBtnText: {
    color: '#1E3A8A',
    fontSize: 14,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.78,
  },
});
