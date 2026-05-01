import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, FlatList, RefreshControl, Modal, TouchableOpacity, Alert, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, typography, spacing } from '../../styles/theme';
import { packageAPI } from '../../services/api';
import Card from '../../components/ui/Card';
import Toast from 'react-native-toast-message';

const AdminPackages = () => {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [editModal, setEditModal] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [formData, setFormData] = useState({});
  const [actionLoading, setActionLoading] = useState(false);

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

  const openEditModal = (pkg) => {
    setSelectedPackage(pkg);
    setFormData({
      name: pkg.name,
      description: pkg.description,
      destination: pkg.destination,
      duration: String(pkg.duration),
      price: String(pkg.price),
    });
    setEditModal(true);
  };

  const updatePackage = async () => {
    try {
      setActionLoading(true);
      await packageAPI.update(selectedPackage._id, {
        name: formData.name,
        description: formData.description,
        destination: formData.destination,
        duration: parseInt(formData.duration),
        price: parseFloat(formData.price),
      });
      Toast.show({ type: 'success', text1: 'Package updated successfully' });
      setEditModal(false);
      fetchPackages();
    } catch (err) {
      Toast.show({ type: 'error', text1: 'Failed to update package' });
    } finally {
      setActionLoading(false);
    }
  };

  const deletePackage = async (id) => {
    Alert.alert('Delete Package', 'Are you sure you want to delete this package?', [
      { text: 'Cancel', onPress: () => {} },
      {
        text: 'Delete',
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
    <Card style={styles.packageCard}>
      <Text style={styles.packageName}>{item.name}</Text>
      <Text style={styles.packageDetail}>Destination: {item.destination}</Text>
      <Text style={styles.packageDetail}>Duration: {item.duration} days</Text>
      <Text style={[styles.packageDetail, { color: colors.primary, fontWeight: 'bold' }]}>
        LKR {item.price?.toLocaleString()}
      </Text>
      <View style={styles.actionButtons}>
        <TouchableOpacity 
          style={[styles.actionButton, styles.editButton]}
          onPress={() => openEditModal(item)}
          disabled={actionLoading}
        >
          <Text style={styles.actionButtonText}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.actionButton, styles.deleteButton]}
          onPress={() => deletePackage(item._id)}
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
        <Text style={styles.title}>Packages Management</Text>
        <Text style={styles.count}>{packages.length} packages</Text>
      </View>

      {error && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {packages.length === 0 ? (
        <View style={[styles.content, { justifyContent: 'center' }]}>
          <Text style={styles.placeholder}>No packages found</Text>
        </View>
      ) : (
        <FlatList
          data={packages}
          renderItem={({ item }) => <PackageItem item={item} />}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.listContent}
          scrollEnabled={true}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        />
      )}

      <Modal visible={editModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Edit Package</Text>
            
            <Text style={styles.label}>Name</Text>
            <TextInput
              style={styles.input}
              value={formData.name}
              onChangeText={(text) => setFormData({ ...formData, name: text })}
              placeholderTextColor={colors.gray[400]}
            />
            
            <Text style={styles.label}>Description</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={formData.description}
              onChangeText={(text) => setFormData({ ...formData, description: text })}
              multiline
              numberOfLines={3}
              placeholderTextColor={colors.gray[400]}
            />
            
            <Text style={styles.label}>Destination</Text>
            <TextInput
              style={styles.input}
              value={formData.destination}
              onChangeText={(text) => setFormData({ ...formData, destination: text })}
              placeholderTextColor={colors.gray[400]}
            />
            
            <Text style={styles.label}>Duration (days)</Text>
            <TextInput
              style={styles.input}
              value={formData.duration}
              onChangeText={(text) => setFormData({ ...formData, duration: text })}
              keyboardType="number-pad"
              placeholderTextColor={colors.gray[400]}
            />
            
            <Text style={styles.label}>Price (LKR)</Text>
            <TextInput
              style={styles.input}
              value={formData.price}
              onChangeText={(text) => setFormData({ ...formData, price: text })}
              keyboardType="decimal-pad"
              placeholderTextColor={colors.gray[400]}
            />

            <TouchableOpacity 
              style={styles.saveButton}
              onPress={updatePackage}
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
  packageCard: {
    marginBottom: spacing.md,
    padding: spacing.lg,
  },
  packageName: {
    ...typography.h4,
    color: colors.gray[50],
    marginBottom: spacing.sm,
  },
  packageDetail: {
    ...typography.body,
    color: colors.gray[600],
    marginBottom: spacing.xs,
  },
  placeholder: {
    ...typography.body,
    color: colors.gray[500],
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  actionButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 6,
  },
  editButton: {
    backgroundColor: colors.primary,
  },
  deleteButton: {
    backgroundColor: colors.error,
  },
  actionButtonText: {
    color: 'white',
    ...typography.caption,
    fontWeight: 'bold',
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
  textArea: {
    textAlignVertical: 'top',
    minHeight: 80,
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

export default AdminPackages;
