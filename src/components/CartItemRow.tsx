import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import type { CartItem } from '@/types/cart';
import type { Product } from '@/types/product';

type CartItemRowProps = {
  item: CartItem;
  onIncrement: (product: Product) => void;
  onDecrement: (productId: string) => void;
  onRemove: (productId: string) => void;
};

export default function CartItemRow({
  item,
  onIncrement,
  onDecrement,
  onRemove,
}: CartItemRowProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const { product, count } = item;
  const lineTotal = product.price * count;

  return (
    <View style={styles.rowCard}>
      <View style={styles.imageBox}>
        {imageFailed ? (
          <View style={styles.fallbackBox}>
            <Text style={styles.fallbackText}>
              {product.name.slice(0, 2).toUpperCase()}
            </Text>
          </View>
        ) : (
          <Image
            source={{ uri: product.image }}
            style={styles.image}
            resizeMode="cover"
            accessibilityLabel={product.name}
            onError={() => setImageFailed(true)}
          />
        )}
      </View>

      <View style={styles.details}>
        <View style={styles.topLine}>
          <Text style={styles.name} numberOfLines={2}>
            {product.name}
          </Text>
          <Pressable
            onPress={() => onRemove(product.id)}
            style={({ pressed }) => [styles.removeBtn, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel={`Remove ${product.name} from cart`}>
            <Text style={styles.removeText}>Remove</Text>
          </Pressable>
        </View>

        <Text style={styles.meta}>
          {product.quantity} · ₹{product.price.toFixed(2)} each
        </Text>

        <View style={styles.bottomLine}>
          <View style={styles.stepper}>
            <Pressable
              onPress={() => onDecrement(product.id)}
              style={({ pressed }) => [styles.stepBtn, pressed && styles.stepPressed]}
              hitSlop={6}
              accessibilityRole="button"
              accessibilityLabel={`Decrease ${product.name} quantity`}>
              <Text style={styles.stepText}>-</Text>
            </Pressable>

            <Text
              style={styles.countText}
              accessibilityLabel={`${product.name} selected count ${count}`}>
              {count}
            </Text>

            <Pressable
              onPress={() => onIncrement(product)}
              style={({ pressed }) => [styles.stepBtn, pressed && styles.stepPressed]}
              hitSlop={6}
              accessibilityRole="button"
              accessibilityLabel={`Increase ${product.name} quantity`}>
              <Text style={styles.stepText}>+</Text>
            </Pressable>
          </View>

          <Text style={styles.lineTotal}>₹{lineTotal.toFixed(2)}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  rowCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 12,
  },
  imageBox: {
    width: 78,
    height: 78,
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  fallbackBox: {
    flex: 1,
    backgroundColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fallbackText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1E3A8A',
  },
  details: {
    flex: 1,
    justifyContent: 'space-between',
  },
  topLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  name: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: '#0F172A',
  },
  removeBtn: {
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  pressed: {
    opacity: 0.65,
  },
  removeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#DC2626',
  },
  meta: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
    marginBottom: 8,
  },
  bottomLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E3A8A',
    borderRadius: 8,
    overflow: 'hidden',
  },
  stepBtn: {
    paddingHorizontal: 11,
    paddingVertical: 5,
  },
  stepPressed: {
    backgroundColor: '#172554',
  },
  stepText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  countText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
    minWidth: 20,
    textAlign: 'center',
  },
  lineTotal: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
  },
});
