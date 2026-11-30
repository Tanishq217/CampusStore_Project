import { StatusBar } from 'expo-status-bar';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ExploreScreen() {
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar style="light" />
      <View style={styles.header}>
        <Text style={styles.brand}>CAMPUSSTORE</Text>
        <Text style={styles.title}>Campus Pickup & Info</Text>
        <Text style={styles.subtitle}>Quick essentials around the quad</Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Pickup Counters</Text>
          <Text style={styles.cardBody}>
            North Quad Desk (8:00 AM - 10:00 PM) and Hostel Block B Lobby (6:00 PM - 1:00 AM).
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Student Essentials</Text>
          <Text style={styles.cardBody}>
            Browse stationery, late-night snacks, study gear, bottles, room supplies, and drinks from the Home tab.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Campus Guarantee</Text>
          <Text style={styles.cardBody}>
            Curated everyday items stocked for classes, lab sessions, and hostel life.
          </Text>
        </View>
      </ScrollView>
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
    paddingTop: 16,
    paddingBottom: 22,
  },
  brand: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.2,
    color: '#93C5FD',
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#FFFFFF',
    marginTop: 4,
  },
  subtitle: {
    fontSize: 13,
    color: '#DBEAFE',
    marginTop: 4,
  },
  scrollView: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  content: {
    padding: 20,
    gap: 14,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 6,
  },
  cardBody: {
    fontSize: 14,
    lineHeight: 20,
    color: '#475569',
  },
});
