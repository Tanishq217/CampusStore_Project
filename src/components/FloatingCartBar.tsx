import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useCart } from '@/context/CartContext';

type FloatingCartBarProps = {
  bottomOffset?: number;
};

export default function FloatingCartBar({ bottomOffset = 12 }: FloatingCartBarProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { totalItems, totalAmount } = useCart();

  if (totalItems === 0) {
    return null;
  }

  return (
    <View
      style={[
        styles.wrapper,
        { bottom: insets.bottom + bottomOffset },
      ]}
      pointerEvents="box-none">
      <Pressable
        style={({ pressed }) => [styles.bar, pressed && styles.barPressed]}
        onPress={() => router.push('/cart')}
        accessibilityRole="button"
        accessibilityLabel={`View cart with ${totalItems} items totaling ₹${totalAmount.toFixed(2)}`}>
        <View>
          <Text style={styles.countText}>
            {totalItems} {totalItems === 1 ? 'item' : 'items'}
          </Text>
          <Text style={styles.totalText}>₹{totalAmount.toFixed(2)}</Text>
        </View>

        <View style={styles.actionBadge}>
          <Text style={styles.actionText}>View Cart</Text>
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 16,
    right: 16,
  },
  bar: {
    backgroundColor: '#1E3A8A',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 6,
  },
  barPressed: {
    backgroundColor: '#172554',
  },
  countText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#BFDBFE',
  },
  totalText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#FFFFFF',
    marginTop: 2,
  },
  actionBadge: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  actionText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1E3A8A',
  },
});
