import React from 'react';
import { View, StyleSheet } from 'react-native';
import { BlurView } from 'expo-blur';
import { spacing, borderRadius, shadows, colors } from '../../styles/theme';

const Card = ({
  children,
  style,
  onPress,
  pressable = false,
  variant = 'default',
  ...props
}) => {
  const Wrapper = pressable ? require('react-native').TouchableOpacity : View;

  const variantStyles = {
    default: {
      backgroundColor: colors.surface,
      borderColor: colors.gray[300],
    },
    elevated: {
      backgroundColor: colors.surfaceStrong,
      borderColor: colors.gray[300],
    },
    bordered: {
      backgroundColor: colors.surfaceMuted,
      borderColor: colors.gray[300],
      borderWidth: 1,
    },
  };

  return (
    <Wrapper
      style={[
        styles.card,
        variantStyles[variant],
        pressable && styles.pressable,
        style,
      ]}
      onPress={pressable ? onPress : undefined}
      activeOpacity={pressable ? 0.85 : 1}
      {...props}
    >
      <BlurView intensity={18} tint="dark" style={StyleSheet.absoluteFillObject} />
      <View style={styles.overlay} />
      {children}
    </Wrapper>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: borderRadius.lg,
    padding: spacing.md + 2,
    marginBottom: spacing.md,
    overflow: 'hidden',
    borderWidth: 1,
    ...shadows.md,
  },
  pressable: {
    paddingVertical: spacing.lg,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(2, 6, 23, 0.08)',
  },
});

export default Card;
