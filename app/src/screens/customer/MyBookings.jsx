import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { bookingAPI } from '../../services/api';
import { colors, spacing, typography } from '../../styles/theme';

const MyBookingsScreen = ({ navigation }) => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const response = await bookingAPI.getMyBookings();
      setBookings(response.data);
    } catch (error) {
      console.error('Error fetching bookings:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to fetch bookings',
      });
    } finally {
      setLoading(false);
    }
  };

  // Format date in UTC to avoid timezone issues
  const formatDateUTC = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    // Use toISOString() and extract just the date part
    const isoString = date.toISOString();
    const [datePart] = isoString.split('T');
    const [year, month, day] = datePart.split('-');
    return `${day}/${month}/${year}`;
  };

  // Check if booking can be edited (more than 12 hours until booking date - aligned with web)
  const getHoursUntilBooking = (bookingDate) => {
    const diffMs = new Date(bookingDate).getTime() - Date.now();
    return diffMs / (1000 * 60 * 60);
  };

  const canShowEdit = (booking) => {
    const hoursUntilBooking = getHoursUntilBooking(booking.bookingDate);
    return booking.status === 'pending' && hoursUntilBooking > 12;
  };

  const canShowCancel = (booking) => {
    return booking.status === 'pending' || booking.status === 'confirmed';
  };

  const handleEdit = (booking) => {
    navigation.navigate('Plans', {
      screen: 'BookingForm',
      params: { editingBooking: booking },
    });
  };

  const handleCancel = async (bookingId, bookingName) => {
    Alert.alert(
      'Cancel Booking',
      `Are you sure you want to cancel this booking?`,
      [
        { text: 'No', onPress: () => {}, style: 'cancel' },
        {
          text: 'Yes',
          onPress: async () => {
            try {
              await bookingAPI.update(bookingId, { status: 'cancelled' });
              Toast.show({
                type: 'success',
                text1: 'Success',
                text2: 'Booking cancelled',
              });
              fetchBookings();
            } catch (error) {
              Toast.show({
                type: 'error',
                text1: 'Error',
                text2: error.response?.data?.message || 'Failed to cancel booking',
              });
            }
          },
          style: 'destructive',
        },
      ]
    );
  };

  const BookingCard = ({ item }) => (
    <Card>
      <View style={styles.bookingTop}>
        <View>
          <Text style={styles.packageName}>{item.package?.name}</Text>
          <Text style={styles.destination}>{item.package?.destination}</Text>
        </View>
        <View
          style={[
            styles.badge,
            item.status === 'confirmed' && styles.badgeActive,
            item.status === 'pending' && styles.badgePending,
            item.status === 'completed' && styles.badgeCompleted,
            item.status === 'cancelled' && styles.badgeCancelled,
          ]}
        >
          <Text style={styles.badgeText}>{item.status}</Text>
        </View>
      </View>

      <View style={styles.details}>
        <DetailRow label="Booking Date" value={formatDateUTC(item.createdAt)} />
        <DetailRow
          label="Travel Date"
          value={`${formatDateUTC(item.bookingDate)} - ${formatDateUTC(item.endDate)}`}
        />
        <DetailRow label="Total Price" value={`Rs. ${item.totalPrice?.toLocaleString()}`} highlight />
      </View>

      {(canShowEdit(item) || canShowCancel(item)) && (
        <View style={styles.actions}>
          {canShowEdit(item) && (
            <TouchableOpacity
              style={[styles.actionButton, styles.editButton]}
              onPress={() => handleEdit(item)}
            >
              <Text style={styles.actionButtonText}>Edit</Text>
            </TouchableOpacity>
          )}
          {canShowCancel(item) && (
            <TouchableOpacity
              style={[styles.actionButton, styles.cancelButton]}
              onPress={() => handleCancel(item._id, item.package?.name)}
            >
              <Text style={[styles.actionButtonText, styles.cancelButtonText]}>Cancel</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </Card>
  );

  const DetailRow = ({ label, value, highlight }) => (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={[styles.detailValue, highlight && styles.detailHighlight]}>
        {value}
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={bookings}
        renderItem={({ item }) => <BookingCard item={item} />}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No bookings yet</Text>
          </View>
        }
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={fetchBookings} />
        }
      />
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
  bookingTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.lg,
  },
  packageName: {
    ...typography.h4,
    color: colors.gray[50],
  },
  destination: {
    ...typography.bodySm,
    color: colors.gray[500],
    marginTop: spacing.xs,
  },
  badge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 20,
    backgroundColor: colors.gray[200],
  },
  badgeActive: {
    backgroundColor: '#dcfce7',
  },
  badgePending: {
    backgroundColor: '#fef3c7',
  },
  badgeCompleted: {
    backgroundColor: '#cffafe',
  },
  badgeCancelled: {
    backgroundColor: '#fee2e2',
  },
  badgeText: {
    ...typography.caption,
    fontWeight: '600',
    color: '#000',
    textTransform: 'capitalize',
  },
  details: {
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.gray[200],
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.lg,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.gray[200],
  },
  actionButton: {
    flex: 1,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: 8,
    alignItems: 'center',
  },
  editButton: {
    backgroundColor: colors.primary,
  },
  cancelButton: {
    backgroundColor: '#fecaca',
  },
  actionButtonText: {
    ...typography.bodySm,
    fontWeight: '600',
    color: colors.gray[50],
  },
  cancelButtonText: {
    color: '#991b1b',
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
  detailHighlight: {
    color: colors.primary,
    fontSize: 16,
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: spacing.xl,
  },
  emptyText: {
    ...typography.body,
    color: colors.gray[500],
  },
});

export default MyBookingsScreen;
