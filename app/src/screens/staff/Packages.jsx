import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl, ActivityIndicator, TouchableOpacity, Modal, TextInput, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, typography, spacing } from '../../styles/theme';
import Card from '../../components/ui/Card';
import { packageAPI } from '../../services/api';
import Toast from 'react-native-toast-message';

const StaffPackages = () => {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [formModal, setFormModal] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    destination: '',
    duration: '',
    price: '',
    maxPeople: '',
  });

  useEffect(() => {
    fetchPackages();
    const interval = setInterval(fetchPackages, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchPackages = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await packageAPI.getAll();
      setPackages(response.data || []);
    } catch (err) {
      console.error('Error fetching packages:', err);
      setError('Failed to load packages');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchPackages();
    setRefreshing(false);
  };

  const openCreateModal = () => {
    setSelectedPackage(null);
    setFormData({ name: '', description: '', destination: '', duration: '', price: '', maxPeople: '' });
    setFormModal(true);
  };

  const openEditModal = (pkg) => {
    setSelectedPackage(pkg);
    setFormData({
      name: pkg.name || '',
      description: pkg.description || '',
      destination: pkg.destination || '',
      duration: String(pkg.duration ?? ''),
      price: String(pkg.price ?? ''),
      maxPeople: String(pkg.maxPeople ?? ''),
    });
    setFormModal(true);
  };

  const submitPackage = async () => {
    try {
      setActionLoading(true);
      const payload = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        destination: formData.destination.trim(),
        duration: formData.duration ? parseInt(formData.duration, 10) : undefined,
        price: formData.price ? parseFloat(formData.price) : undefined,
        maxPeople: formData.maxPeople ? parseInt(formData.maxPeople, 10) : undefined,
      };

      if (selectedPackage) {
        await packageAPI.update(selectedPackage._id, payload);
        Toast.show({ type: 'success', text1: 'Package updated successfully' });
      } else {
        await packageAPI.create(payload);
        Toast.show({ type: 'success', text1: 'Package created successfully' });
      }

      setFormModal(false);
      fetchPackages();
    } catch (err) {
      Toast.show({ type: 'error', text1: selectedPackage ? 'Failed to update package' : 'Failed to create package' });
    } finally {
      setActionLoading(false);
    }
  };

  const deletePackage = async (id) => {
    Alert.alert('Delete Package', 'Are you sure you want to delete this package?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            setActionLoading(true);
            await packageAPI.delete(id);
            Toast.show({ type: 'success', text1: 'Package deleted successfully' });
            fetchPackages();
          } catch (err) {
            Toast.show({ type: 'error', text1: 'Failed to delete package' });
          } finally {
            setActionLoading(false);
          }
        },
      },
    ]);
  };

  const PackageItem = ({ item }) => (
    <Card style={styles.card}>
      <Text style={styles.itemTitle}>{item.name}</Text>
      <Text style={styles.itemText}>Destination: {item.destination || '-'}</Text>
      <Text style={styles.itemText}>Duration: {item.duration || '-'} days</Text>
      <Text style={styles.itemText}>Max People: {item.maxPeople || '-'}</Text>
      <Text style={styles.priceText}>LKR {Number(item.price || 0).toLocaleString()}</Text>
      <View style={styles.actionsRow}>
        <TouchableOpacity style={styles.editButton} onPress={() => openEditModal(item)} disabled={actionLoading}>
          <Text style={styles.actionText}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.deleteButton} onPress={() => deletePackage(item._id)} disabled={actionLoading}>
          <Text style={styles.actionText}>Delete</Text>
        </TouchableOpacity>
      </View>
    </Card>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Packages</Text>
          <Text style={styles.subtitle}>{packages.length} packages</Text>
        </View>
        <TouchableOpacity style={styles.addButton} onPress={openCreateModal}>
          <Text style={styles.addButtonText}>+ Add</Text>
        </TouchableOpacity>
      </View>

      {error ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}

      {packages.length === 0 ? (
        <View style={styles.emptyWrap}>
          <Text style={styles.placeholder}>No packages found</Text>
        </View>
      ) : (
        <FlatList
          data={packages}
          keyExtractor={(item) => item._id}
          renderItem={({ item }) => <PackageItem item={item} />}
          contentContainerStyle={styles.listContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        />
      )}

      <Modal visible={formModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.modalTitle}>{selectedPackage ? 'Edit Package' : 'Add Package'}</Text>
              <LabeledInput label="Name" value={formData.name} onChangeText={(value) => setFormData({ ...formData, name: value })} />
              <LabeledInput label="Description" value={formData.description} onChangeText={(value) => setFormData({ ...formData, description: value })} multiline />
              <LabeledInput label="Destination" value={formData.destination} onChangeText={(value) => setFormData({ ...formData, destination: value })} />
              <LabeledInput label="Duration" value={formData.duration} onChangeText={(value) => setFormData({ ...formData, duration: value })} keyboardType="number-pad" />
              <LabeledInput label="Price" value={formData.price} onChangeText={(value) => setFormData({ ...formData, price: value })} keyboardType="decimal-pad" />
              <LabeledInput label="Max People" value={formData.maxPeople} onChangeText={(value) => setFormData({ ...formData, maxPeople: value })} keyboardType="number-pad" />

              <TouchableOpacity style={styles.saveButton} onPress={submitPackage} disabled={actionLoading}>
                <Text style={styles.saveButtonText}>{actionLoading ? 'Saving...' : 'Save'}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.cancelButton} onPress={() => setFormModal(false)} disabled={actionLoading}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const LabeledInput = ({ label, ...props }) => (
  <View style={styles.inputGroup}>
    <Text style={styles.inputLabel}>{label}</Text>
    <TextInput style={[styles.input, props.multiline && styles.textArea]} placeholderTextColor={colors.gray[400]} {...props} />
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
    backgroundColor: colors.surfaceStrong,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: { ...typography.h2, color: colors.gray[50] },
  subtitle: { ...typography.bodySm, color: colors.gray[500], marginTop: spacing.xs },
  addButton: { backgroundColor: colors.primary, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: 10 },
  addButtonText: { color: 'white', fontWeight: '700' },
  loadingWrap: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyWrap: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: spacing.lg },
  listContent: { padding: spacing.lg, paddingBottom: spacing.xl },
  card: { marginBottom: spacing.md, padding: spacing.lg },
  itemTitle: { ...typography.h4, color: colors.gray[50], marginBottom: spacing.xs },
  itemText: { ...typography.body, color: colors.gray[600], marginBottom: spacing.xs },
  priceText: { ...typography.body, color: colors.primary, fontWeight: '700', marginTop: spacing.xs },
  actionsRow: { flexDirection: 'row', justifyContent: 'flex-end', gap: spacing.sm, marginTop: spacing.md },
  editButton: { backgroundColor: colors.info, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: 8 },
  deleteButton: { backgroundColor: colors.error, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: 8 },
  actionText: { color: 'white', fontWeight: '700' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: colors.surfaceStrong, borderTopLeftRadius: 18, borderTopRightRadius: 18, padding: spacing.lg, maxHeight: '90%' },
  modalTitle: { ...typography.h3, color: colors.gray[50], marginBottom: spacing.md },
  inputGroup: { marginBottom: spacing.md },
  inputLabel: { ...typography.bodySm, color: colors.gray[700], marginBottom: spacing.xs, fontWeight: '600' },
  input: { borderWidth: 1, borderColor: colors.gray[300], borderRadius: 10, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, backgroundColor: colors.surfaceMuted, color: colors.gray[50], ...typography.body },
  textArea: { minHeight: 90, textAlignVertical: 'top' },
  saveButton: { backgroundColor: colors.primary, borderRadius: 10, paddingVertical: spacing.md, alignItems: 'center', marginTop: spacing.sm },
  saveButtonText: { color: 'white', fontWeight: '700' },
  cancelButton: { backgroundColor: colors.gray[200], borderRadius: 10, paddingVertical: spacing.md, alignItems: 'center', marginTop: spacing.sm },
  cancelButtonText: { color: colors.gray[50], fontWeight: '700' },
  placeholder: { ...typography.body, color: colors.gray[500] },
  errorBox: { backgroundColor: colors.error, margin: spacing.lg, padding: spacing.md, borderRadius: 10 },
  errorText: { color: 'white', ...typography.body },
});

export default StaffPackages;
