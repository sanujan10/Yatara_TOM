import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  Modal,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, typography, spacing } from '../../styles/theme';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Toast from 'react-native-toast-message';
import { userAPI } from '../../services/api';

const StaffCustomers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [detailModal, setDetailModal] = useState(false);
  const [editModal, setEditModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await userAPI.getAll();
      setUsers(res.data || []);
    } catch (err) {
      console.error('Failed to load users', err);
      Toast.show({ type: 'error', text1: 'Failed to load customers' });
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchUsers();
    setRefreshing(false);
  };

  const openCreate = () => {
    setSelectedUser(null);
    setForm({ name: '', email: '', phone: '', password: '' });
    setEditModal(true);
  };

  const openEdit = (user) => {
    setSelectedUser(user);
    setForm({ name: user.name || '', email: user.email || '', phone: user.phone || '', password: '' });
    setEditModal(true);
  };

  const submitUser = async () => {
    try {
      setActionLoading(true);
      if (selectedUser) {
        // update
        await userAPI.update(selectedUser._id, {
          name: form.name,
          email: form.email,
          phone: form.phone,
          password: form.password || undefined,
        });
        Toast.show({ type: 'success', text1: 'Customer updated' });
      } else {
        // create
        await userAPI.create({
          name: form.name,
          email: form.email,
          phone: form.phone,
          password: form.password,
          role: 'customer',
        });
        Toast.show({ type: 'success', text1: 'Customer created' });
      }
      setEditModal(false);
      fetchUsers();
    } catch (err) {
      console.error('User save failed', err);
      Toast.show({ type: 'error', text1: err.response?.data?.message || 'Failed to save customer' });
    } finally {
      setActionLoading(false);
    }
  };

  const removeUser = async (id) => {
    try {
      setActionLoading(true);
      await userAPI.delete(id);
      Toast.show({ type: 'success', text1: 'Customer removed' });
      fetchUsers();
    } catch (err) {
      console.error('Delete failed', err);
      Toast.show({ type: 'error', text1: err.response?.data?.message || 'Failed to remove customer' });
    } finally {
      setActionLoading(false);
    }
  };

  const CustomerCard = ({ item }) => (
    <Card>
      <View style={styles.rowTop}>
        <View>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.meta}>{item.email}</Text>
        </View>
        <View style={styles.actions}>
          <Button title="View" variant="outline" size="sm" onPress={() => { setSelectedUser(item); setDetailModal(true); }} style={styles.actionButton} />
          <Button title="Edit" size="sm" onPress={() => openEdit(item)} style={styles.actionButton} />
        </View>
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
      <View style={styles.header}>
        <Text style={styles.title}>Customers</Text>
        <Button title="Add Customer" onPress={openCreate} />
      </View>

      {users.length === 0 ? (
        <View style={[styles.content, { justifyContent: 'center' }]}>
          <Text style={styles.placeholder}>No customers found</Text>
        </View>
      ) : (
        <FlatList
          data={users}
          renderItem={({ item }) => <CustomerCard item={item} />}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.listContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        />
      )}

      <Modal visible={detailModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {selectedUser ? (
              <>
                <Text style={styles.modalTitle}>Customer Details</Text>
                <Text style={styles.bookingDetail}>Name: {selectedUser.name}</Text>
                <Text style={styles.bookingDetail}>Email: {selectedUser.email}</Text>
                <Text style={styles.bookingDetail}>Phone: {selectedUser.phone || 'N/A'}</Text>
                <View style={{ flexDirection: 'row', marginTop: spacing.md }}>
                  <TouchableOpacity style={[styles.cancelButton, { marginRight: spacing.sm }]} onPress={() => { setDetailModal(false); }}>
                    <Text style={styles.cancelButtonText}>Close</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.cancelButton} onPress={() => { setDetailModal(false); openEdit(selectedUser); }}>
                    <Text style={styles.cancelButtonText}>Edit</Text>
                  </TouchableOpacity>
                </View>
              </>
            ) : (
              <ActivityIndicator size="large" color={colors.primary} />
            )}
          </View>
        </View>
      </Modal>

      <Modal visible={editModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{selectedUser ? 'Edit Customer' : 'Create Customer'}</Text>
            <TextInput placeholder="Full name" style={styles.input} value={form.name} onChangeText={(t) => setForm((s) => ({ ...s, name: t }))} />
            <TextInput placeholder="Email" style={styles.input} value={form.email} onChangeText={(t) => setForm((s) => ({ ...s, email: t }))} keyboardType="email-address" />
            <TextInput placeholder="Phone" style={styles.input} value={form.phone} onChangeText={(t) => setForm((s) => ({ ...s, phone: t }))} keyboardType="phone-pad" />
            <TextInput placeholder="Temporary password" style={styles.input} value={form.password} onChangeText={(t) => setForm((s) => ({ ...s, password: t }))} secureTextEntry />
            <View style={{ flexDirection: 'row', marginTop: spacing.md }}>
              <TouchableOpacity style={[styles.cancelButton, { marginRight: spacing.sm }]} onPress={() => setEditModal(false)} disabled={actionLoading}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.cancelButton} onPress={submitUser} disabled={actionLoading}>
                <Text style={styles.cancelButtonText}>{actionLoading ? 'Saving...' : 'Save'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  title: {
    ...typography.h2,
    color: colors.gray[50],
    marginBottom: spacing.lg,
  },
  placeholder: {
    ...typography.body,
    color: colors.gray[500],
  },
  listContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xl,
  },
  rowTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  name: {
    ...typography.h4,
    color: colors.gray[50],
  },
  meta: {
    ...typography.bodySm,
    color: colors.gray[600],
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  actionButton: {
    minWidth: 48,
    minHeight: 32,
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
    borderRadius: 6,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    backgroundColor: colors.surfaceStrong,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: spacing.lg,
    paddingBottom: spacing.xl,
  },
  modalTitle: {
    ...typography.h3,
    color: colors.gray[50],
    marginBottom: spacing.lg,
  },
  bookingDetail: {
    ...typography.body,
    color: colors.gray[600],
    marginBottom: spacing.xs,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.gray[300],
    borderRadius: 8,
    padding: spacing.md,
    marginBottom: spacing.sm,
    backgroundColor: colors.surfaceMuted,
    color: colors.gray[50],
  },
  statusOption: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: 8,
    backgroundColor: colors.surfaceMuted,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.gray[200],
  },
  cancelButton: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: 8,
    backgroundColor: colors.gray[200],
    marginTop: spacing.lg,
  },
  cancelButtonText: {
    ...typography.body,
    color: colors.gray[50],
    fontWeight: '600',
    textAlign: 'center',
  },
});

export default StaffCustomers;
