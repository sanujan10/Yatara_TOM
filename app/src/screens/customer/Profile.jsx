import React, { useEffect, useState, useContext } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import AuthContext from '../../context/AuthContext';
import { colors, spacing, typography } from '../../styles/theme';

const ProfileScreen = () => {
  const { state, signOut, updateProfile, changePassword, refreshProfile } = useContext(AuthContext);
  const { user } = state;
  const [profileForm, setProfileForm] = useState({ name: '', email: '', phone: '' });
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '' });
  const [loading, setLoading] = useState(false);
  const [activeForm, setActiveForm] = useState(null);

  useEffect(() => {
    if (user) {
      setProfileForm({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
      });
    }
  }, [user]);

  const handleProfileSubmit = async () => {
    setLoading(true);
    try {
      const result = await updateProfile(profileForm);
      if (result.success) {
        await refreshProfile();
        setActiveForm(null);
      }
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = async () => {
    setLoading(true);
    try {
      const result = await changePassword(passwordForm);
      if (result.success) {
        setPasswordForm({ currentPassword: '', newPassword: '' });
        setActiveForm(null);
      }
    } finally {
      setLoading(false);
    }
  };

  const openProfileForm = () => setActiveForm('profile');
  const openPasswordForm = () => setActiveForm('password');
  const closeForms = () => setActiveForm(null);

  const handleLogout = () => {
    signOut();
  };

  if (!user) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {user?.name?.charAt(0).toUpperCase()}
            </Text>
          </View>
          <Text style={styles.name}>{user?.name}</Text>
          <Text style={styles.email}>{user?.email}</Text>
        </View>

        <Card>
          <Text style={styles.sectionTitle}>Customer Details</Text>
          <ProfileField label="Name" value={user.name} />
          <ProfileField label="Email" value={user.email} />
          <ProfileField label="Phone" value={user.phone || 'N/A'} />
          <ProfileField label="Role" value={user.role} />
          <ProfileField
            label="Member Since"
            value={user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
          />

          {activeForm === null ? (
            <View>
              <Button
                title="Edit Profile"
                variant="outline"
                fullWidth
                style={styles.button}
                onPress={openProfileForm}
              />
              <Button
                title="Change Password"
                variant="outline"
                fullWidth
                style={styles.button}
                onPress={openPasswordForm}
              />
            </View>
          ) : null}
        </Card>

        {activeForm === 'profile' && (
          <Card>
            <Text style={styles.sectionTitle}>Edit Profile</Text>
            <Input
              label="Name"
              value={profileForm.name}
              onChangeText={(value) => setProfileForm(prev => ({ ...prev, name: value }))}
              placeholder="Your name"
            />
            <Input
              label="Email"
              value={profileForm.email}
              onChangeText={(value) => setProfileForm(prev => ({ ...prev, email: value }))}
              placeholder="Your email"
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <Input
              label="Phone"
              value={profileForm.phone}
              onChangeText={(value) => setProfileForm(prev => ({ ...prev, phone: value }))}
              placeholder="Your phone number"
              keyboardType="phone-pad"
            />
            <Button
              title={loading ? 'Saving...' : 'Save Profile'}
              onPress={handleProfileSubmit}
              disabled={loading}
              fullWidth
              style={styles.button}
            />
            <Button
              title="Cancel"
              variant="outline"
              onPress={closeForms}
              disabled={loading}
              fullWidth
            />
          </Card>
        )}

        {activeForm === 'password' && (
          <Card>
            <Text style={styles.sectionTitle}>Change Password</Text>
            <Input
              label="Current Password"
              value={passwordForm.currentPassword}
              onChangeText={(value) => setPasswordForm(prev => ({ ...prev, currentPassword: value }))}
              placeholder="Current password"
              type="password"
            />
            <Input
              label="New Password"
              value={passwordForm.newPassword}
              onChangeText={(value) => setPasswordForm(prev => ({ ...prev, newPassword: value }))}
              placeholder="New password"
              type="password"
            />
            <Button
              title={loading ? 'Updating...' : 'Change Password'}
              onPress={handlePasswordSubmit}
              disabled={loading}
              fullWidth
              style={styles.button}
            />
            <Button
              title="Cancel"
              variant="outline"
              onPress={closeForms}
              disabled={loading}
              fullWidth
            />
          </Card>
        )}

        <Button
          title="Logout"
          onPress={handleLogout}
          variant="danger"
          fullWidth
          style={styles.logoutButton}
        />
      </ScrollView>
    </SafeAreaView>
  );
};

const ProfileField = ({ label, value }) => (
  <View style={styles.field}>
    <Text style={styles.fieldLabel}>{label}</Text>
    <Text style={styles.fieldValue}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xl,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.xl,
    paddingBottom: spacing.xl,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray[300],
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  avatarText: {
    ...typography.h1,
    color: colors.gray[50],
  },
  name: {
    ...typography.h3,
    color: colors.gray[50],
  },
  email: {
    ...typography.bodySm,
    color: colors.gray[500],
    marginTop: spacing.xs,
  },
  sectionTitle: {
    ...typography.h4,
    color: colors.gray[50],
    marginBottom: spacing.lg,
  },
  subsectionTitle: {
    ...typography.body,
    fontWeight: '700',
    color: colors.gray[50],
    marginBottom: spacing.md,
  },
  field: {
    marginBottom: spacing.lg,
  },
  fieldLabel: {
    ...typography.bodySm,
    color: colors.gray[600],
    marginBottom: spacing.xs,
  },
  fieldValue: {
    ...typography.body,
    fontWeight: '600',
    color: colors.gray[50],
  },
  button: {
    marginBottom: spacing.md,
  },
  logoutButton: {
    marginTop: spacing.lg,
  },
});

export default ProfileScreen;
