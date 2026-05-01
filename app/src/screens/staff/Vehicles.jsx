import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl, ActivityIndicator, TouchableOpacity, Modal, TextInput, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, typography, spacing } from '../../styles/theme';
import Card from '../../components/ui/Card';
import { vehicleAPI } from '../../services/api';
import Toast from 'react-native-toast-message';

const StaffVehicles = () => {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [formModal, setFormModal] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [formData, setFormData] = useState({
    model: '',
    registrationNumber: '',
    capacity: '',
    driverName: '',
    driverPhone: '',
    isAvailable: true,
  });

  useEffect(() => {
    fetchVehicles();
    const interval = setInterval(fetchVehicles, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchVehicles = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await vehicleAPI.getAll();
      setVehicles(response.data || []);
    } catch (err) {
      console.error('Error fetching vehicles:', err);
      setError('Failed to load vehicles');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchVehicles();
    setRefreshing(false);
  };

  const openCreateModal = () => {
    setSelectedVehicle(null);
    setFormData({ model: '', registrationNumber: '', capacity: '', driverName: '', driverPhone: '', isAvailable: true });
    setFormModal(true);
  };

  const openEditModal = (vehicle) => {
    setSelectedVehicle(vehicle);
    setFormData({
      model: vehicle.model || '',
      registrationNumber: vehicle.registrationNumber || '',
      capacity: String(vehicle.capacity ?? ''),
      driverName: vehicle.driverName || '',
      driverPhone: vehicle.driverPhone || '',
      isAvailable: Boolean(vehicle.isAvailable),
    });
    setFormModal(true);
  };

  const submitVehicle = async () => {
    try {
      setActionLoading(true);
      const payload = {
        model: formData.model.trim(),
        registrationNumber: formData.registrationNumber.trim(),
        capacity: formData.capacity ? parseInt(formData.capacity, 10) : undefined,
        driverName: formData.driverName.trim(),
        driverPhone: formData.driverPhone.trim(),
        isAvailable: formData.isAvailable,
      };

      if (selectedVehicle) {
        await vehicleAPI.update(selectedVehicle._id, payload);
        Toast.show({ type: 'success', text1: 'Vehicle updated successfully' });
      } else {
        await vehicleAPI.create(payload);
        Toast.show({ type: 'success', text1: 'Vehicle created successfully' });
      }

      setFormModal(false);
      fetchVehicles();
    } catch (err) {
      Toast.show({ type: 'error', text1: selectedVehicle ? 'Failed to update vehicle' : 'Failed to create vehicle' });
    } finally {
      setActionLoading(false);
    }
  };

  const deleteVehicle = async (id) => {
    Alert.alert('Delete Vehicle', 'Are you sure you want to delete this vehicle?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            setActionLoading(true);
            await vehicleAPI.delete(id);
            Toast.show({ type: 'success', text1: 'Vehicle deleted successfully' });
            fetchVehicles();
          } catch (err) {
            Toast.show({ type: 'error', text1: 'Failed to delete vehicle' });
          } finally {
            setActionLoading(false);
          }
        },
      },
    ]);
  };

  const VehicleItem = ({ item }) => (
    <Card style={styles.card}>
      <View style={styles.topRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.itemTitle}>{item.model}</Text>
          <Text style={styles.itemText}>Registration: {item.registrationNumber}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: item.isAvailable ? colors.success : colors.error }]}>
          <Text style={styles.statusText}>{item.isAvailable ? 'Available' : 'Unavailable'}</Text>
        </View>
      </View>
      <Text style={styles.itemText}>Capacity: {item.capacity || '-'} seats</Text>
      <Text style={styles.itemText}>Driver: {item.driverName || '-'}</Text>
      <Text style={styles.itemText}>Phone: {item.driverPhone || '-'}</Text>
      <View style={styles.actionsRow}>
        <TouchableOpacity style={styles.editButton} onPress={() => openEditModal(item)} disabled={actionLoading}>
          <Text style={styles.actionText}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.deleteButton} onPress={() => deleteVehicle(item._id)} disabled={actionLoading}>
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
          <Text style={styles.title}>Vehicles</Text>
          <Text style={styles.subtitle}>{vehicles.length} vehicles</Text>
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

      {vehicles.length === 0 ? (
        <View style={styles.emptyWrap}>
          <Text style={styles.placeholder}>No vehicles found</Text>
        </View>
      ) : (
        <FlatList
          data={vehicles}
          keyExtractor={(item) => item._id}
          renderItem={({ item }) => <VehicleItem item={item} />}
          contentContainerStyle={styles.listContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        />
      )}

      <Modal visible={formModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.modalTitle}>{selectedVehicle ? 'Edit Vehicle' : 'Add Vehicle'}</Text>
              <LabeledInput label="Model" value={formData.model} onChangeText={(value) => setFormData({ ...formData, model: value })} />
              <LabeledInput label="Registration Number" value={formData.registrationNumber} onChangeText={(value) => setFormData({ ...formData, registrationNumber: value })} />
              <LabeledInput label="Capacity" value={formData.capacity} onChangeText={(value) => setFormData({ ...formData, capacity: value })} keyboardType="number-pad" />
              <LabeledInput label="Driver Name" value={formData.driverName} onChangeText={(value) => setFormData({ ...formData, driverName: value })} />
              <LabeledInput label="Driver Phone" value={formData.driverPhone} onChangeText={(value) => setFormData({ ...formData, driverPhone: value })} keyboardType="phone-pad" />

              <TouchableOpacity style={styles.availabilityButton} onPress={() => setFormData({ ...formData, isAvailable: !formData.isAvailable })}>
                <Text style={styles.availabilityButtonText}>Availability: {formData.isAvailable ? 'Available' : 'Unavailable'}</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.saveButton} onPress={submitVehicle} disabled={actionLoading}>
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
    <TextInput style={styles.input} placeholderTextColor={colors.gray[400]} {...props} />
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.lg, paddingBottom: spacing.md, backgroundColor: colors.surfaceStrong, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { ...typography.h2, color: colors.gray[50] },
  subtitle: { ...typography.bodySm, color: colors.gray[500], marginTop: spacing.xs },
  addButton: { backgroundColor: colors.primary, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: 10 },
  addButtonText: { color: 'white', fontWeight: '700' },
  loadingWrap: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyWrap: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: spacing.lg },
  listContent: { padding: spacing.lg, paddingBottom: spacing.xl },
  card: { marginBottom: spacing.md, padding: spacing.lg },
  topRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: spacing.sm },
  itemTitle: { ...typography.h4, color: colors.gray[50], marginBottom: spacing.xs },
  itemText: { ...typography.body, color: colors.gray[600], marginBottom: spacing.xs },
  statusBadge: { paddingHorizontal: spacing.md, paddingVertical: spacing.xs, borderRadius: 12 },
  statusText: { color: 'white', ...typography.caption, fontWeight: '700' },
  actionsRow: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: spacing.md, gap: spacing.sm },
  editButton: { backgroundColor: colors.info, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: 8 },
  deleteButton: { backgroundColor: colors.error, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: 8 },
  actionText: { color: 'white', fontWeight: '700' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: colors.surfaceStrong, borderTopLeftRadius: 18, borderTopRightRadius: 18, padding: spacing.lg, maxHeight: '90%' },
  modalTitle: { ...typography.h3, color: colors.gray[50], marginBottom: spacing.md },
  inputGroup: { marginBottom: spacing.md },
  inputLabel: { ...typography.bodySm, color: colors.gray[700], marginBottom: spacing.xs, fontWeight: '600' },
  input: { borderWidth: 1, borderColor: colors.gray[300], borderRadius: 10, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, backgroundColor: colors.surfaceMuted, color: colors.gray[50], ...typography.body },
  availabilityButton: { backgroundColor: colors.gray[100], borderRadius: 10, paddingVertical: spacing.md, alignItems: 'center', marginBottom: spacing.md },
  availabilityButtonText: { color: colors.gray[50], fontWeight: '700' },
  saveButton: { backgroundColor: colors.primary, borderRadius: 10, paddingVertical: spacing.md, alignItems: 'center', marginTop: spacing.sm },
  saveButtonText: { color: 'white', fontWeight: '700' },
  cancelButton: { backgroundColor: colors.gray[200], borderRadius: 10, paddingVertical: spacing.md, alignItems: 'center', marginTop: spacing.sm },
  cancelButtonText: { color: colors.gray[50], fontWeight: '700' },
  placeholder: { ...typography.body, color: colors.gray[500] },
  errorBox: { backgroundColor: colors.error, margin: spacing.lg, padding: spacing.md, borderRadius: 10 },
  errorText: { color: 'white', ...typography.body },
});

export default StaffVehicles;
