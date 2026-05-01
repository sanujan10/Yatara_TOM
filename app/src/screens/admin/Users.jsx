import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, FlatList, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, typography, spacing } from '../../styles/theme';
import { userAPI } from '../../services/api';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import Toast from 'react-native-toast-message';

const defaultFormState = {
  name: '',
  email: '',
  phone: '',
  password: '',
  role: 'customer',
};

const editableRoles = ['customer', 'staff'];

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [editingUserId, setEditingUserId] = useState(null);
  const [formData, setFormData] = useState(defaultFormState);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await userAPI.getAll();
      setUsers(response.data || []);
    } catch (err) {
      console.error('Error fetching users:', err);
      setError('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = useMemo(() => {
    if (!search.trim()) {
      return users;
    }

    const query = search.toLowerCase();
    return users.filter((user) => {
      const haystack = `${user.name} ${user.email} ${user.phone || ''} ${user.role}`.toLowerCase();
      return haystack.includes(query);
    });
  }, [search, users]);

  const resetForm = () => {
    setFormData({ ...defaultFormState, role: 'customer' });
    setEditingUserId(null);
  };

  const handleEdit = (user) => {
    setEditingUserId(user._id);
    setFormData({
      name: user.name || '',
      email: user.email || '',
      phone: user.phone || '',
      password: '',
      role: user.role || 'customer',
    });
  };

  const handleDelete = (user) => {
    Alert.alert(
      'Remove User',
      `Remove ${user.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
              setSaving(true);
              await userAPI.delete(user._id);
              Toast.show({ type: 'success', text1: 'User removed' });
              await fetchUsers();
              if (editingUserId === user._id) {
                resetForm();
              }
            } catch (err) {
              Toast.show({ type: 'error', text1: err.response?.data?.message || 'Delete failed' });
            } finally {
              setSaving(false);
            }
          },
        },
      ]
    );
  };

  const handleSave = async () => {
    if (!formData.name.trim() || !formData.email.trim()) {
      Toast.show({ type: 'error', text1: 'Name and email are required' });
      return;
    }

    if (!editingUserId && !formData.password.trim()) {
      Toast.show({ type: 'error', text1: 'Temporary password is required' });
      return;
    }

    try {
      setSaving(true);

      const payload = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        role: editableRoles.includes(formData.role) ? formData.role : 'customer',
        ...(formData.password.trim() ? { password: formData.password } : {}),
      };

      if (editingUserId) {
        await userAPI.update(editingUserId, payload);
        Toast.show({ type: 'success', text1: 'User updated successfully' });
      } else {
        await userAPI.create(payload);
        Toast.show({ type: 'success', text1: 'User created successfully' });
      }

      resetForm();
      await fetchUsers();
    } catch (err) {
      Toast.show({
        type: 'error',
        text1: err.response?.data?.message || 'Failed to save user',
      });
    } finally {
      setSaving(false);
    }
  };

  const getRoleBadgeColor = (role) => {
    switch (role?.toLowerCase()) {
      case 'admin':
        return colors.error;
      case 'staff':
        return colors.warning;
      case 'customer':
        return colors.success;
      default:
        return colors.info;
    }
  };

  const canAssignRoles = true;

  const UserItem = ({ item }) => (
    <Card style={styles.userCard}>
      <View style={styles.userHeader}>
        <View style={styles.userInfo}>
          <Text style={styles.userName}>{item.name}</Text>
          <Text style={styles.userEmail}>{item.email}</Text>
        </View>
        <View style={[styles.roleBadge, { backgroundColor: getRoleBadgeColor(item.role) }]}>
          <Text style={styles.roleText}>{item.role?.toUpperCase()}</Text>
        </View>
      </View>
      <Text style={styles.userDetail}>Phone: {item.phone}</Text>
      <View style={styles.rowActions}>
        <Button title="Edit" size="sm" variant="outline" onPress={() => handleEdit(item)} style={styles.actionButton} />
        <Button title="Remove" size="sm" variant="danger" onPress={() => handleDelete(item)} style={styles.actionButton} />
      </View>
    </Card>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={[styles.content, { justifyContent: 'center' }]}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Users Management</Text>
          <Text style={styles.count}>{users.length} users</Text>
        </View>

        <Card style={styles.formCard}>
          <Text style={styles.formTitle}>{editingUserId ? 'Edit User' : 'Add User'}</Text>
          <Text style={styles.formSubtitle}>
            {editingUserId ? 'Update role or set a new temporary password.' : 'Create a customer or staff account.'}
          </Text>

          <Input
            label="Full Name"
            placeholder="Enter full name"
            value={formData.name}
            onChangeText={(value) => setFormData((current) => ({ ...current, name: value }))}
          />
          <Input
            label="Email"
            placeholder="name@example.com"
            value={formData.email}
            onChangeText={(value) => setFormData((current) => ({ ...current, email: value }))}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <Input
            label="Phone"
            placeholder="+94 77 123 4567"
            value={formData.phone}
            onChangeText={(value) => setFormData((current) => ({ ...current, phone: value }))}
            keyboardType="phone-pad"
          />
          <Input
            label={editingUserId ? 'New Password' : 'Temporary Password'}
            placeholder={editingUserId ? 'Leave blank to keep current password' : 'Set a temporary password'}
            value={formData.password}
            onChangeText={(value) => setFormData((current) => ({ ...current, password: value }))}
            type="password"
          />

          {canAssignRoles && (
            <View style={styles.roleSection}>
              <Text style={styles.roleLabel}>Role</Text>
              <View style={styles.roleOptions}>
                {editableRoles.map((role) => {
                  const selected = formData.role === role;
                  return (
                    <TouchableOpacity
                      key={role}
                      style={[styles.roleOption, selected && styles.roleOptionSelected]}
                      onPress={() => setFormData((current) => ({ ...current, role }))}
                    >
                      <Text style={[styles.roleOptionText, selected && styles.roleOptionTextSelected]}>
                        {role}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}

          <View style={styles.formButtons}>
            <Button
              title={editingUserId ? 'Update User' : 'Add User'}
              onPress={handleSave}
              loading={saving}
              fullWidth
            />
            {editingUserId && (
              <Button
                title="Cancel Edit"
                variant="outline"
                onPress={resetForm}
                fullWidth
              />
            )}
          </View>
        </Card>

        <Card style={styles.searchCard}>
          <Input
            placeholder="Search by name, email, phone, or role"
            value={search}
            onChangeText={setSearch}
          />
        </Card>

      {error && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

        {filteredUsers.length === 0 ? (
          <View style={[styles.content, { justifyContent: 'center' }]}>
            <Text style={styles.placeholder}>No users found</Text>
          </View>
        ) : (
          <FlatList
            data={filteredUsers}
            renderItem={({ item }) => <UserItem item={item} />}
            keyExtractor={(item) => item._id}
            contentContainerStyle={styles.listContent}
            scrollEnabled={false}
          />
        )}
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
    paddingBottom: spacing.xl,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  header: {
    padding: spacing.lg,
    backgroundColor: colors.surfaceStrong,
  },
  formCard: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.lg,
    padding: spacing.lg,
  },
  formTitle: {
    ...typography.h3,
    color: colors.gray[50],
  },
  formSubtitle: {
    ...typography.caption,
    color: colors.gray[500],
    marginTop: spacing.xs,
    marginBottom: spacing.md,
  },
  roleSection: {
    marginBottom: spacing.md,
  },
  roleLabel: {
    ...typography.bodySm,
    fontWeight: '600',
    color: colors.gray[500],
    marginBottom: spacing.xs,
  },
  roleOptions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  roleOption: {
    borderWidth: 1,
    borderColor: colors.gray[200],
    borderRadius: 999,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surfaceMuted,
  },
  roleOptionSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  roleOptionText: {
    ...typography.caption,
    color: colors.gray[500],
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  roleOptionTextSelected: {
    color: colors.gray[50],
  },
  formButtons: {
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  searchCard: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    padding: spacing.lg,
  },
  title: {
    ...typography.h2,
    color: colors.gray[50],
  },
  count: {
    ...typography.caption,
    color: colors.gray[500],
    marginTop: spacing.sm,
  },
  errorBox: {
    backgroundColor: colors.error,
    padding: spacing.md,
    margin: spacing.lg,
    borderRadius: 8,
  },
  errorText: {
    color: 'white',
    ...typography.body,
  },
  listContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xl,
  },
  userCard: {
    marginBottom: spacing.md,
    padding: spacing.lg,
    marginHorizontal: spacing.lg,
  },
  userHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    ...typography.h4,
    color: colors.gray[50],
    marginBottom: spacing.xs,
  },
  userEmail: {
    ...typography.body,
    color: colors.gray[500],
  },
  roleBadge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 12,
  },
  roleText: {
    color: 'white',
    ...typography.caption,
    fontWeight: 'bold',
  },
  userDetail: {
    ...typography.body,
    color: colors.gray[600],
  },
  rowActions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
    justifyContent: 'flex-end',
  },
  actionButton: {
    minWidth: 56,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 6,
  },
  placeholder: {
    ...typography.body,
    color: colors.gray[500],
  },
});

export default AdminUsers;
