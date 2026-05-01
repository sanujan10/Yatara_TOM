import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl, Modal, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { bookingAPI } from '../../services/api';
import { colors, spacing, typography } from '../../styles/theme';
import Toast from 'react-native-toast-message';

const StaffBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [statusModal, setStatusModal] = useState(false);
  const [detailModal, setDetailModal] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const statuses = ['pending', 'confirmed', 'completed', 'cancelled'];

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const response = await bookingAPI.getAll();
      setBookings(response.data);
    } catch (error) {
      console.error('Error fetching bookings:', error);
    } finally {
      setLoading(false);
    }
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

  const BookingCard = ({ item }) => (
    <Card>
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Text style={styles.packageName}>{item.package?.name}</Text>
          <Text style={styles.customer}>{item.user?.name}</Text>
        </View>
        <View
          style={[
            styles.badge,
            item.status === 'pending' && styles.badgePending,
            item.status === 'confirmed' && styles.badgeActive,
            item.status === 'completed' && styles.badgeCompleted,
          ]}
        >
          <Text style={styles.badgeText}>{item.status}</Text>
        </View>
      </View>

      <View style={styles.details}>
        <DetailRow label="Booking ID" value={item._id?.slice(-6)} />
        <DetailRow label="Travel Dates" value={`${new Date(item.startDate).toLocaleDateString()} - ${new Date(item.endDate).toLocaleDateString()}`} />
        <DetailRow label="Total Price" value={`Rs. ${item.totalPrice}`} />
      </View>

      <View style={styles.actions}>
        <Button
          title="Details"
          variant="outline"
          size="sm"
          onPress={() => {
            setSelectedBooking(item);
            setDetailModal(true);
          }}
          style={styles.actionButton}
        />
        <Button
          title="Update"
          size="sm"
          onPress={() => {
            setSelectedBooking(item);
            setStatusModal(true);
          }}
          style={styles.actionButton}
        />
      </View>
    </Card>
  );

  const DetailRow = ({ label, value }) => (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={bookings}
        renderItem={({ item }) => <BookingCard item={item} />}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={fetchBookings} />
        }
      />

      <Modal visible={detailModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {selectedBooking ? (
              <>
                <Text style={styles.modalTitle}>Booking Details</Text>
                <Text style={styles.bookingDetail}>ID: {selectedBooking._id}</Text>
                <Text style={styles.bookingDetail}>Customer: {selectedBooking.user?.name || selectedBooking.user?.email}</Text>
                <Text style={styles.bookingDetail}>Package: {selectedBooking.package?.name || 'N/A'}</Text>
                <Text style={styles.bookingDetail}>Dates: {selectedBooking.startDate?.split('T')[0]} to {selectedBooking.endDate?.split('T')[0]}</Text>
                <Text style={styles.bookingDetail}>Total: LKR {selectedBooking.totalPrice?.toLocaleString()}</Text>
                <TouchableOpacity style={styles.cancelButton} onPress={() => setDetailModal(false)}>
                  <Text style={styles.cancelButtonText}>Close</Text>
                </TouchableOpacity>
              </>
            ) : (
              <ActivityIndicator size="large" color={colors.primary} />
            )}
          </View>
        </View>
      </Modal>

      <Modal visible={statusModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Change Booking Status</Text>
            {statuses.map((status) => (
              <TouchableOpacity
                key={status}
                style={[
                  styles.statusOption,
                  selectedBooking?.status === status && styles.statusOptionActive,
                ]}
                onPress={() => updateStatus(selectedBooking._id, status)}
                disabled={actionLoading}
              >
                <Text style={[
                  styles.statusOptionText,
                  selectedBooking?.status === status && styles.statusOptionTextActive,
                ]}>{status.toUpperCase()}</Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={styles.cancelButton} onPress={() => setStatusModal(false)} disabled={actionLoading}>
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
  listContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.lg,
  },
  headerContent: {
    flex: 1,
  },
  packageName: {
    ...typography.h4,
    color: colors.gray[50],
  },
  customer: {
    ...typography.bodySm,
    color: colors.gray[600],
    marginTop: spacing.xs,
  },
  badge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 20,
    backgroundColor: colors.gray[200],
  },
  badgePending: {
    backgroundColor: '#fef3c7',
  },
  badgeActive: {
    backgroundColor: '#dcfce7',
  },
  badgeCompleted: {
    backgroundColor: '#cffafe',
  },
  badgeText: {
    ...typography.caption,
    fontWeight: '600',
    color: '#000',
    textTransform: 'capitalize',
  },
  details: {
    paddingVertical: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.gray[200],
    borderBottomWidth: 1,
    borderBottomColor: colors.gray[200],
    marginBottom: spacing.lg,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  detailLabel: {
    ...typography.bodySm,
    color: colors.gray[600],
  },
  detailValue: {
    ...typography.bodySm,
    fontWeight: '600',
    color: colors.gray[50],
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  actionButton: {
    flex: 0,
    minWidth: 68,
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

export default StaffBookings;
