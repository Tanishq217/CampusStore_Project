import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import type { Product } from '@/types/product';

type ProductCardProps = {
  product: Product;
  count: number;
  onAdd: (product: Product) => void;
  onDecrement: (productId: string) => void;
};

export default function ProductCard({
  product,
  count,
  onAdd,
  onDecrement,
}: ProductCardProps) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <View style={styles.card}>
      <View style={styles.imageBox}>
        {imageFailed ? (
          <View style={styles.fallbackBox}>
            <Text style={styles.fallbackText}>{product.name.slice(0, 2).toUpperCase()}</Text>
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

      <Text style={styles.name} numberOfLines={2}>
        {product.name}
      </Text>

      <Text style={styles.quantity}>{product.quantity}</Text>

      <View style={styles.footerRow}>
        <Text style={styles.price} numberOfLines={1}>
          ₹{product.price}
        </Text>

        {count === 0 ? (
          <Pressable
            style={({ pressed }) => [styles.addButton, pressed && styles.addButtonPressed]}
            onPress={() => onAdd(product)}
            hitSlop={6}
            accessibilityRole="button"
            accessibilityLabel={`Add ${product.name}`}>
            <Text style={styles.addText}>ADD</Text>
          </Pressable>
        ) : (
          <View style={styles.stepper}>
            <Pressable
              style={({ pressed }) => [styles.stepButton, pressed && styles.stepButtonPressed]}
              onPress={() => onDecrement(product.id)}
              hitSlop={6}
              accessibilityRole="button"
              accessibilityLabel={`Decrease ${product.name} quantity`}>
              <Text style={styles.stepText}>-</Text>
            </Pressable>

            <Text
              style={styles.countText}
              accessibilityLabel={`${product.name} quantity ${count}`}>
              {count}
            </Text>

            <Pressable
              style={({ pressed }) => [styles.stepButton, pressed && styles.stepButtonPressed]}
              onPress={() => onAdd(product)}
              hitSlop={6}
              accessibilityRole="button"
              accessibilityLabel={`Increase ${product.name} quantity`}>
              <Text style={styles.stepText}>+</Text>
            </Pressable>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  imageBox: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
    overflow: 'hidden',
    marginBottom: 10,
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
    fontSize: 18,
    fontWeight: '700',
    color: '#1E3A8A',
  },
  name: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
    lineHeight: 19,
    minHeight: 38,
  },
  quantity: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 4,
    marginBottom: 10,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 'auto',
    gap: 6,
  },
  price: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
  },
  addButton: {
    borderWidth: 1,
    borderColor: '#1E3A8A',
    backgroundColor: '#EFF6FF',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 6,
    flexShrink: 0,
  },
  addButtonPressed: {
    backgroundColor: '#DBEAFE',
  },
  addText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1E3A8A',
    letterSpacing: 0.4,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E3A8A',
    borderRadius: 8,
    overflow: 'hidden',
    flexShrink: 0,
  },
  stepButton: {
    paddingHorizontal: 9,
    paddingVertical: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepButtonPressed: {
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
    minWidth: 18,
    textAlign: 'center',
  },
});
