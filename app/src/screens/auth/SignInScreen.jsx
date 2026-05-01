import React, { useState, useContext } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import AuthContext from '../../context/AuthContext';
import { colors, spacing, typography } from '../../styles/theme';

const SignInScreen = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const { signIn } = useContext(AuthContext);

  const validateForm = () => {
    const newErrors = {};
    if (!email) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(email)) newErrors.email = 'Invalid email';
    if (!password) newErrors.password = 'Password is required';
    return newErrors;
  };

  const handleSignIn = async () => {
    const newErrors = validateForm();
    setErrors(newErrors);

    if (Object.keys(newErrors).length === 0) {
      setIsLoading(true);
      await signIn(email.trim().toLowerCase(), password);
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.glowOne} />
        <View style={styles.glowTwo} />
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <MaterialCommunityIcons name="bus" size={48} color={colors.primary} />
          </View>
          <Text style={styles.title}>Yatara TOMS</Text>
          <Text style={styles.subtitle}>Luxury travel operations in one glass-clear workspace.</Text>
          <View style={styles.badge}>
            <MaterialCommunityIcons name="compass-outline" size={14} color={colors.primary} />
            <Text style={styles.badgeText}>Premium travel control</Text>
          </View>
        </View>

        <View style={styles.form}>
          <Input
            label="Email"
            placeholder="Enter your email"
            value={email}
            onChangeText={setEmail}
            error={errors.email}
            icon="email"
            keyboardType="email-address"
          />

          <Input
            label="Password"
            placeholder="Enter your password"
            value={password}
            onChangeText={setPassword}
            error={errors.password}
            type="password"
            icon="lock"
          />

          <TouchableOpacity style={styles.forgotLink}>
            <Text style={styles.forgotText}>Forgot Password?</Text>
          </TouchableOpacity>

          <Button
            title={isLoading ? 'Signing In...' : 'Sign In'}
            onPress={handleSignIn}
            fullWidth
            disabled={isLoading}
            loading={isLoading}
          />

          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>or</Text>
            <View style={styles.dividerLine} />
          </View>

          <Button
            title="Create Account"
            variant="outline"
            onPress={() => navigation.navigate('SignUp')}
            fullWidth
          />
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Demo Credentials: admin@yatara.com / password
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  logoContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.surfaceStrong,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.28)',
  },
  title: {
    ...typography.h2,
    color: colors.gray[50],
    marginBottom: spacing.xs,
    textAlign: 'center',
  },
  subtitle: {
    ...typography.bodySm,
    color: colors.gray[500],
    textAlign: 'center',
    paddingHorizontal: spacing.md,
  },
  form: {
    marginVertical: spacing.xl,
  },
  forgotLink: {
    alignSelf: 'flex-end',
    marginBottom: spacing.lg,
  },
  forgotText: {
    ...typography.bodySm,
    color: colors.primary,
    fontWeight: '600',
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: spacing.lg,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.gray[300],
  },
  dividerText: {
    ...typography.bodySm,
    color: colors.gray[500],
    marginHorizontal: spacing.md,
  },
  footer: {
    marginTop: spacing.xl,
    paddingTop: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.gray[300],
  },
  footerText: {
    ...typography.bodyXs,
    color: colors.gray[500],
    textAlign: 'center',
  },
  badge: {
    marginTop: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 9999,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.24)',
    backgroundColor: 'rgba(6, 78, 59, 0.4)',
  },
  badgeText: {
    ...typography.caption,
    color: colors.gray[50],
    fontWeight: '600',
  },
  glowOne: {
    position: 'absolute',
    top: 60,
    left: -90,
    width: 220,
    height: 220,
    borderRadius: 220,
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
  },
  glowTwo: {
    position: 'absolute',
    right: -70,
    top: 180,
    width: 180,
    height: 180,
    borderRadius: 180,
    backgroundColor: 'rgba(59, 130, 246, 0.08)',
  },
});

export default SignInScreen;
