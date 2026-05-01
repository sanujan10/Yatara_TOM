import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, FlatList, RefreshControl, Modal, TouchableOpacity, Alert, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, typography, spacing } from '../../styles/theme';
import { vehicleAPI } from '../../services/api';
import Card from '../../components/ui/Card';
import Toast from 'react-native-toast-message';

const AdminVehicles = () => {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [editModal, setEditModal] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [formData, setFormData] = useState({});
  const [actionLoading, setActionLoading] = useState(false);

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

  const openEditModal = (vehicle) => {
    setSelectedVehicle(vehicle);
    setFormData({
      model: vehicle.model,
      registrationNumber: vehicle.registrationNumber,
      capacity: String(vehicle.capacity),
      driverName: vehicle.driverName,
      driverPhone: vehicle.driverPhone,
    });
    setEditModal(true);
  };

  const updateVehicle = async () => {
    try {
      setActionLoading(true);
      await vehicleAPI.update(selectedVehicle._id, {
        model: formData.model,
        registrationNumber: formData.registrationNumber,
        capacity: parseInt(formData.capacity),
        driverName: formData.driverName,
        driverPhone: formData.driverPhone,
      });
      Toast.show({ type: 'success', text1: 'Vehicle updated successfully' });
      setEditModal(false);
      fetchVehicles();
    } catch (err) {
      Toast.show({ type: 'error', text1: 'Failed to update vehicle' });
    } finally {
      setActionLoading(false);
    }
  };

  const deleteVehicle = async (id) => {
    Alert.alert('Delete Vehicle', 'Are you sure you want to delete this vehicle?', [
      { text: 'Cancel', onPress: () => {} },
      {
        text: 'Delete',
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

  const toggleAvailability = async (id, currentStatus) => {
    try {
      setActionLoading(true);
      await vehicleAPI.update(id, { isAvailable: !currentStatus });
      Toast.show({ type: 'success', text1: `Vehicle marked as ${!currentStatus ? 'available' : 'unavailable'}` });
      fetchVehicles();
    } catch (err) {
      Toast.show({ type: 'error', text1: 'Failed to update vehicle status' });
    } finally {
      setActionLoading(false);
    }
  };

  const VehicleItem = ({ item }) => (
    <Card style={styles.vehicleCard}>
      <View style={styles.vehicleHeader}>
        <View style={styles.vehicleInfo}>
          <Text style={styles.vehicleModel}>{item.model}</Text>
          <Text style={styles.vehicleDetail}>Registration: {item.registrationNumber}</Text>
        </View>
        <View style={[styles.availabilityBadge, { backgroundColor: item.isAvailable ? colors.success : colors.error }]}>
          <Text style={styles.availabilityText}>{item.isAvailable ? 'Available' : 'Unavailable'}</Text>
        </View>
      </View>
      <Text style={styles.vehicleDetail}>Capacity: {item.capacity} seats</Text>
      <Text style={styles.vehicleDetail}>Driver: {item.driverName || 'Not assigned'}</Text>
      <Text style={styles.vehicleDetail}>Phone: {item.driverPhone || 'N/A'}</Text>
      <View style={styles.actionButtons}>
        <TouchableOpacity 
          style={[styles.actionButton, styles.editButton]}
          onPress={() => openEditModal(item)}
          disabled={actionLoading}
        >
          <Text style={styles.actionButtonText}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.actionButton, item.isAvailable ? styles.unavailableButton : styles.availableButton]}
          onPress={() => toggleAvailability(item._id, item.isAvailable)}
          disabled={actionLoading}
        >
          <Text style={styles.actionButtonText}>{item.isAvailable ? 'Mark Unavailable' : 'Mark Available'}</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.actionButton, styles.deleteButton]}
          onPress={() => deleteVehicle(item._id)}
          disabled={actionLoading}
        >
          <Text style={styles.actionButtonText}>Delete</Text>
        </TouchableOpacity>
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
        <Text style={styles.title}>Vehicles Management</Text>
        <Text style={styles.count}>{vehicles.length} vehicles</Text>
      </View>

      {error && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {vehicles.length === 0 ? (
        <View style={[styles.content, { justifyContent: 'center' }]}>
          <Text style={styles.placeholder}>No vehicles found</Text>
        </View>
      ) : (
        <FlatList
          data={vehicles}
          renderItem={({ item }) => <VehicleItem item={item} />}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.listContent}
          scrollEnabled={true}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        />
      )}

      <Modal visible={editModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Edit Vehicle</Text>
            
            <Text style={styles.label}>Model</Text>
            <TextInput
              style={styles.input}
              value={formData.model}
              onChangeText={(text) => setFormData({ ...formData, model: text })}
              placeholderTextColor={colors.gray[400]}
            />
            
            <Text style={styles.label}>Registration Number</Text>
            <TextInput
              style={styles.input}
              value={formData.registrationNumber}
              onChangeText={(text) => setFormData({ ...formData, registrationNumber: text })}
              placeholderTextColor={colors.gray[400]}
            />
            
            <Text style={styles.label}>Capacity (seats)</Text>
            <TextInput
              style={styles.input}
              value={formData.capacity}
              onChangeText={(text) => setFormData({ ...formData, capacity: text })}
              keyboardType="number-pad"
              placeholderTextColor={colors.gray[400]}
            />
            
            <Text style={styles.label}>Driver Name</Text>
            <TextInput
              style={styles.input}
              value={formData.driverName}
              onChangeText={(text) => setFormData({ ...formData, driverName: text })}
              placeholderTextColor={colors.gray[400]}
            />
            
            <Text style={styles.label}>Driver Phone</Text>
            <TextInput
              style={styles.input}
              value={formData.driverPhone}
              onChangeText={(text) => setFormData({ ...formData, driverPhone: text })}
              keyboardType="phone-pad"
              placeholderTextColor={colors.gray[400]}
            />

            <TouchableOpacity 
              style={styles.saveButton}
              onPress={updateVehicle}
              disabled={actionLoading}
            >
              <Text style={styles.saveButtonText}>{actionLoading ? 'Saving...' : 'Save Changes'}</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.cancelButton}
              onPress={() => setEditModal(false)}
              disabled={actionLoading}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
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
  header: {
    padding: spacing.lg,
    backgroundColor: colors.surfaceStrong,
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
  vehicleCard: {
    marginBottom: spacing.md,
    padding: spacing.lg,
  },
  vehicleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  vehicleInfo: {
    flex: 1,
  },
  vehicleModel: {
    ...typography.h4,
    color: colors.gray[50],
    marginBottom: spacing.xs,
  },
  vehicleDetail: {
    ...typography.body,
    color: colors.gray[600],
    marginBottom: spacing.xs,
  },
  availabilityBadge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 12,
  },
  availabilityText: {
    color: 'white',
    ...typography.caption,
    fontWeight: 'bold',
  },
  placeholder: {
    ...typography.body,
    color: colors.gray[500],
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: spacing.md,
    gap: spacing.xs,
    flexWrap: 'wrap',
  },
  actionButton: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 6,
  },
  editButton: {
    backgroundColor: colors.primary,
  },
  availableButton: {
    backgroundColor: colors.success,
  },
  unavailableButton: {
    backgroundColor: colors.warning,
  },
  deleteButton: {
    backgroundColor: colors.error,
  },
  actionButtonText: {
    color: 'white',
    ...typography.caption,
    fontWeight: 'bold',
    fontSize: 11,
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
    maxHeight: '90%',
  },
  modalTitle: {
    ...typography.h3,
    color: colors.gray[50],
    marginBottom: spacing.lg,
  },
  label: {
    ...typography.body,
    color: colors.gray[500],
    fontWeight: '600',
    marginBottom: spacing.xs,
    marginTop: spacing.md,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.gray[300],
    borderRadius: 8,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    ...typography.body,
    color: colors.gray[50],
    backgroundColor: colors.surfaceMuted,
  },
  saveButton: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: 8,
    backgroundColor: colors.primary,
    marginTop: spacing.lg,
  },
  saveButtonText: {
    ...typography.body,
    color: 'white',
    fontWeight: '600',
    textAlign: 'center',
  },
  cancelButton: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: 8,
    backgroundColor: colors.gray[200],
    marginTop: spacing.md,
  },
  cancelButtonText: {
    ...typography.body,
    color: colors.gray[50],
    fontWeight: '600',
    textAlign: 'center',
  },
});

export default AdminVehicles;
