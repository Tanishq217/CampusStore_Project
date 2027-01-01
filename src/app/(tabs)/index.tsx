import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import CategoryCard from '@/components/CategoryCard';
import FloatingCartBar from '@/components/FloatingCartBar';
import { useCart } from '@/context/CartContext';
import type { Category } from '@/types/category';
import { supabase } from '../../../utils/supabase';

export default function HomeScreen() {
  const router = useRouter();
  const { totalItems } = useCart();
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryList, setCategoryList] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!supabase) {
      setError('Supabase is not configured. Check your .env file.');
      setLoading(false);
      return;
    }

    let active = true;

    supabase
      .from('category')
      .select('id,name,image')
      .order('id', { ascending: true })
      .then(({ data, error: fetchError }) => {
        if (!active) return;

        if (fetchError) {
          setError(fetchError.message);
        } else {
          setCategoryList(
            (data ?? []).map((item) => ({
              ...item,
              id: String(item.id),
            }))
          );
        }

        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const clearSearch = () => {
    setSearchQuery('');
  };

  const handleCategoryPress = (category: Category) => {
    router.push({
      pathname: '/category/[id]',
      params: { id: category.id },
    });
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar style="light" />
      <View style={styles.header}>
        <View style={styles.topRow}>
          <View style={styles.brandBlock}>
            <Text style={styles.brand}>CAMPUSSTORE</Text>
            <Text style={styles.tagline}>Ready for your next class</Text>
          </View>

          <Pressable
            style={({ pressed }) => [
              styles.avatarCircle,
              pressed && styles.avatarPressed,
            ]}
            onPress={() => router.push('/profile')}
            accessibilityRole="button"
            accessibilityLabel="Open account">
            <Text style={styles.avatarText}>CS</Text>
          </Pressable>
        </View>

        <View style={styles.locationRow}>
          <Text style={styles.locationPin}>📍</Text>
          <View style={styles.locationInfo}>
            <Text style={styles.locationLabel}>Campus Pickup</Text>
            <Text style={styles.locationAddress}>North Quad · Hostel Block B</Text>
          </View>
        </View>
      </View>

      <View style={styles.searchSection}>
        <View style={styles.searchBox}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search notebooks, snacks, bottles..."
            placeholderTextColor="#94A3B8"
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoCorrect={false}
            autoCapitalize="none"
            returnKeyType="search"
            accessibilityLabel="Search campus essentials"
            onSubmitEditing={() => Keyboard.dismiss()}
          />

          {searchQuery.length > 0 && (
            <Pressable
              onPress={clearSearch}
              style={styles.clearButton}
              accessibilityRole="button"
              accessibilityLabel="Clear search">
              <Text style={styles.clearText}>✕</Text>
            </Pressable>
          )}
        </View>

        {searchQuery.trim().length > 0 && (
          <Text style={styles.searchPreview}>Searching for: {searchQuery}</Text>
        )}
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          totalItems > 0 && styles.scrollContentWithCart,
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">
        <View style={styles.categorySection}>
          <Text style={styles.sectionTitle}>Shop by Category</Text>
          <Text style={styles.sectionSubtitle}>
            Tap a category to explore everyday campus essentials.
          </Text>

          {loading ? (
            <View style={styles.stateBox}>
              <ActivityIndicator size="small" color="#1E3A8A" />
              <Text style={styles.stateText}>Loading campus categories...</Text>
            </View>
          ) : error ? (
            <View style={[styles.stateBox, styles.errorBox]}>
              <Text style={styles.errorTitle}>Could not load categories</Text>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : categoryList.length === 0 ? (
            <View style={styles.stateBox}>
              <Text style={styles.stateText}>No categories available right now.</Text>
            </View>
          ) : (
            <View style={styles.categoryGrid}>
              {categoryList.map((category) => (
                <View key={category.id} style={styles.categoryWrapper}>
                  <CategoryCard category={category} onPress={handleCategoryPress} />
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      <FloatingCartBar bottomOffset={72} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1E3A8A',
  },
  header: {
    backgroundColor: '#1E3A8A',
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 22,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  brandBlock: {
    flex: 1,
  },
  brand: {
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 1.2,
    color: '#93C5FD',
  },
  tagline: {
    fontSize: 22,
    fontWeight: '700',
    color: '#FFFFFF',
    marginTop: 4,
  },
  avatarCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
  },
  avatarPressed: {
    opacity: 0.78,
  },
  avatarText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1E3A8A',
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
  },
  locationPin: {
    fontSize: 18,
    marginRight: 8,
  },
  locationInfo: {
    flex: 1,
  },
  locationLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  locationAddress: {
    fontSize: 13,
    color: '#DBEAFE',
    marginTop: 2,
  },
  searchSection: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
    backgroundColor: '#F8FAFC',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 50,
  },
  searchIcon: {
    fontSize: 16,
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#0F172A',
    paddingVertical: 0,
  },
  clearButton: {
    padding: 8,
    marginLeft: 4,
  },
  clearText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#64748B',
  },
  searchPreview: {
    fontSize: 13,
    color: '#475569',
    marginTop: 10,
  },
  scrollView: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  scrollContent: {
    paddingBottom: 96,
  },
  scrollContentWithCart: {
    paddingBottom: 170,
  },
  categorySection: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 4,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cartBadge: {
    backgroundColor: '#DBEAFE',
    color: '#1E3A8A',
    fontSize: 12,
    fontWeight: '700',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    overflow: 'hidden',
  },
  sectionSubtitle: {
    fontSize: 13,
    color: '#64748B',
    marginBottom: 16,
  },
  stateBox: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    padding: 20,
    alignItems: 'center',
    gap: 8,
  },
  stateText: {
    fontSize: 14,
    color: '#475569',
    textAlign: 'center',
  },
  errorBox: {
    borderColor: '#FECACA',
    backgroundColor: '#FEF2F2',
  },
  errorTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#991B1B',
  },
  errorText: {
    fontSize: 13,
    color: '#B91C1C',
    textAlign: 'center',
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 18,
    marginHorizontal: -6,
  },
  categoryWrapper: {
    width: '33.3333%',
    paddingHorizontal: 6,
  },
});
