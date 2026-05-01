import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, FlatList, RefreshControl, Modal, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, typography, spacing } from '../../styles/theme';
import { bookingAPI } from '../../services/api';
import Card from '../../components/ui/Card';
import Toast from 'react-native-toast-message';

const AdminBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [statusModal, setStatusModal] = useState(false);
  const [detailModal, setDetailModal] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const statuses = ['pending', 'confirmed', 'completed', 'cancelled'];

  useEffect(() => {
    fetchBookings();
    // Refresh every 30 seconds for real-time updates
    const interval = setInterval(fetchBookings, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await bookingAPI.getAll();
      setBookings(response.data || []);
    } catch (err) {
      console.error('Error fetching bookings:', err);
      setError('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchBookings();
    setRefreshing(false);
  };

  const deleteBooking = async (id) => {
    Alert.alert('Delete Booking', 'Are you sure you want to delete this booking?', [
      { text: 'Cancel', onPress: () => {} },
      {
        text: 'Delete',
        onPress: async () => {
          try {
            setActionLoading(true);
            await bookingAPI.delete(id);
            Toast.show({ type: 'success', text1: 'Booking deleted successfully' });
            fetchBookings();
          } catch (err) {
            Toast.show({ type: 'error', text1: 'Failed to delete booking' });
          } finally {
            setActionLoading(false);
          }
        },
      },
    ]);
  };

  const updateStatus = async (id, newStatus) => {
    try {
      setActionLoading(true);
      await bookingAPI.updateStatus(id, newStatus);
      Toast.show({ type: 'success', text1: `Status updated to ${newStatus}` });
      setStatusModal(false);
      fetchBookings();
    } catch (err) {
      Toast.show({ type: 'error', text1: 'Failed to update status' });
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'pending':
        return colors.warning;
      case 'confirmed':
        return colors.success;
      case 'completed':
        return colors.info;
      case 'cancelled':
        return colors.error;
      default:
        return colors.gray[400];
    }
  };

  const BookingItem = ({ item }) => (
    <Card style={styles.bookingCard}>
      <View style={styles.bookingHeader}>
        <View style={styles.bookingInfo}>
          <Text style={styles.bookingId}>Booking #{item._id?.slice(-6)}</Text>
          <Text style={styles.bookingCustomer}>{item.userId?.name || 'Unknown'}</Text>
        </View>
        <TouchableOpacity 
          onPress={() => {
            setSelectedBooking(item);
            setStatusModal(true);
          }}
          style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}
        >
          <Text style={styles.statusText}>{item.status?.toUpperCase()}</Text>
        </TouchableOpacity>
      </View>
      <Text style={styles.bookingDetail}>Package: {item.packageId?.name || 'N/A'}</Text>
      <Text style={styles.bookingDetail}>Dates: {item.startDate?.split('T')[0]} to {item.endDate?.split('T')[0]}</Text>
      <Text style={styles.bookingDetail}>Total: LKR {item.totalPrice?.toLocaleString()}</Text>
      <View style={styles.actionButtons}>
        <TouchableOpacity
          style={[styles.actionButton, styles.viewButton]}
          onPress={() => {
            setSelectedBooking(item);
            setDetailModal(true);
          }}
          disabled={actionLoading}
        >
          <Text style={styles.actionButtonText}>View</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, styles.updateButton]}
          onPress={() => {
            setSelectedBooking(item);
            setStatusModal(true);
          }}
          disabled={actionLoading}
        >
          <Text style={styles.actionButtonText}>Update</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.actionButton, styles.deleteButton]}
          onPress={() => deleteBooking(item._id)}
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
        <Text style={styles.title}>Bookings Management</Text>
        <Text style={styles.count}>{bookings.length} bookings</Text>
      </View>

      {error && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {bookings.length === 0 ? (
        <View style={[styles.content, { justifyContent: 'center' }]}>
          <Text style={styles.placeholder}>No bookings found</Text>
        </View>
      ) : (
        <FlatList
          data={bookings}
          renderItem={({ item }) => <BookingItem item={item} />}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.listContent}
          scrollEnabled={true}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        />
      )}

      <Modal visible={statusModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Change Booking Status</Text>
            {statuses.map((status) => (
              <TouchableOpacity
                key={status}
                style={[
                  styles.statusOption,
                  selectedBooking?.status === status && styles.statusOptionActive
                ]}
                onPress={() => updateStatus(selectedBooking._id, status)}
                disabled={actionLoading}
              >
                <Text style={[
                  styles.statusOptionText,
                  selectedBooking?.status === status && styles.statusOptionTextActive
                ]}>
                  {status.toUpperCase()}
                </Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity 
              style={styles.cancelButton}
              onPress={() => setStatusModal(false)}
              disabled={actionLoading}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal visible={detailModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {selectedBooking ? (
              <>
                <Text style={styles.modalTitle}>Booking Details</Text>
                <Text style={styles.bookingDetail}>ID: {selectedBooking._id}</Text>
                <Text style={styles.bookingDetail}>Customer: {selectedBooking.userId?.name || 'Unknown'}</Text>
                <Text style={styles.bookingDetail}>Package: {selectedBooking.packageId?.name || 'N/A'}</Text>
                <Text style={styles.bookingDetail}>Vehicle: {selectedBooking.vehicleId?.model || 'N/A'}</Text>
                <Text style={styles.bookingDetail}>Dates: {selectedBooking.startDate?.split('T')[0]} to {selectedBooking.endDate?.split('T')[0]}</Text>
                <Text style={styles.bookingDetail}>Pickup: {selectedBooking.pickupLocation || 'N/A'}</Text>
                <Text style={styles.bookingDetail}>Destination: {selectedBooking.destination || 'N/A'}</Text>
                <Text style={styles.bookingDetail}>People: {selectedBooking.numberOfPeople || 1}</Text>
                <Text style={styles.bookingDetail}>Total: LKR {selectedBooking.totalPrice?.toLocaleString()}</Text>
                <Text style={styles.bookingDetail}>Status: {selectedBooking.status?.toUpperCase()}</Text>
                <TouchableOpacity 
                  style={styles.cancelButton}
                  onPress={() => setDetailModal(false)}
                >
                  <Text style={styles.cancelButtonText}>Close</Text>
                </TouchableOpacity>
              </>
            ) : (
              <ActivityIndicator size="large" color={colors.primary} />
            )}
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
  bookingCard: {
    marginBottom: spacing.md,
    padding: spacing.lg,
  },
  bookingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  bookingInfo: {
    flex: 1,
  },
  bookingId: {
    ...typography.h4,
    color: colors.gray[50],
    marginBottom: spacing.xs,
  },
  bookingCustomer: {
    ...typography.body,
    color: colors.gray[500],
  },
  statusBadge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 12,
  },
  statusText: {
    color: '#000',
    ...typography.caption,
    fontWeight: 'bold',
  },
  bookingDetail: {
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
  viewButton: {
    backgroundColor: colors.info,
  },
  updateButton: {
    backgroundColor: colors.warning,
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
  },
  modalTitle: {
    ...typography.h3,
    color: colors.gray[50],
    marginBottom: spacing.lg,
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
  statusOptionActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primary + '15',
  },
  statusOptionText: {
    ...typography.body,
    color: colors.gray[600],
    fontWeight: '600',
  },
  statusOptionTextActive: {
    color: colors.primary,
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

export default AdminBookings;
