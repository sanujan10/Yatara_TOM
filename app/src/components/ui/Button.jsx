import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  View,
} from 'react-native';
import { colors, spacing, typography, borderRadius, shadows } from '../../styles/theme';

const Button = ({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  icon: Icon,
  iconPosition = 'left',
  fullWidth = false,
  style,
  textStyle,
  ...props
}) => {
  const variantStyles = {
    primary: {
      backgroundColor: 'rgba(6, 78, 59, 0.92)',
      borderColor: 'rgba(16, 185, 129, 0.5)',
    },
    secondary: {
      backgroundColor: 'rgba(5, 46, 43, 0.88)',
      borderColor: 'rgba(16, 185, 129, 0.35)',
    },
    outline: {
      backgroundColor: 'transparent',
      borderColor: 'rgba(16, 185, 129, 0.45)',
      borderWidth: 1,
    },
    danger: {
      backgroundColor: colors.danger,
      borderColor: colors.danger,
    },
    ghost: {
      backgroundColor: 'transparent',
      borderColor: 'transparent',
    },
  };

  const sizeStyles = {
    sm: {
      paddingVertical: spacing.sm,
      paddingHorizontal: spacing.md,
      minHeight: 36,
    },
    md: {
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.lg,
      minHeight: 44,
    },
    lg: {
      paddingVertical: spacing.md + 4,
      paddingHorizontal: spacing.xl,
      minHeight: 52,
    },
  };

  const textVariantStyles = {
    primary: { color: colors.gray[50] },
    secondary: { color: colors.gray[50] },
    outline: { color: colors.gray[50] },
    danger: { color: colors.gray[50] },
    ghost: { color: colors.gray[50] },
  };

  return (
    <TouchableOpacity
      style={[
        styles.button,
        variantStyles[variant],
        sizeStyles[size],
        disabled && styles.disabled,
        fullWidth && styles.fullWidth,
        style,
      ]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
      {...props}
    >
      <View style={styles.content}>
        {loading ? (
          <ActivityIndicator color={textVariantStyles[variant].color} />
        ) : (
          <>
            {Icon && iconPosition === 'left' && (
              <View style={styles.iconLeft}>
                <Icon size={20} color={textVariantStyles[variant].color} />
              </View>
            )}
            <Text
              style={[
                styles.text,
                sizeStyles[size],
                textVariantStyles[variant],
                textStyle,
              ]}
              numberOfLines={1}
            >
              {title}
            </Text>
            {Icon && iconPosition === 'right' && (
              <View style={styles.iconRight}>
                <Icon size={20} color={textVariantStyles[variant].color} />
              </View>
            )}
          </>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    borderRadius: borderRadius.lg,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    ...shadows.sm,
  },
  disabled: {
    opacity: 0.58,
  },
  fullWidth: {
    width: '100%',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    ...typography.body,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  iconLeft: {
    marginRight: spacing.sm,
  },
  iconRight: {
    marginLeft: spacing.sm,
  },
});

export default Button;
