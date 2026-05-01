import React, { useState, useEffect, useContext } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Card from '../../components/ui/Card';
import AuthContext from '../../context/AuthContext';
import { bookingAPI } from '../../services/api';
import { colors, spacing, typography } from '../../styles/theme';

const CustomerDashboard = () => {
  const { state } = useContext(AuthContext);
  const [bookings, setBookings] = useState([]);
  const [stats, setStats] = useState({
    totalBookings: 0,
    activeBookings: 0,
    completedBookings: 0,
  });
  const [loading, setLoading] = useState(false);

  useFocusEffect(
    React.useCallback(() => {
      fetchDashboardData();
    }, [])
  );

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const response = await bookingAPI.getMyBookings();
      const bookingsData = response.data;
      setBookings(bookingsData);

      setStats({
        totalBookings: bookingsData.length,
        activeBookings: bookingsData.filter((b) => b.status === 'confirmed').length,
        completedBookings: bookingsData.filter((b) => b.status === 'completed')
          .length,
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ icon, title, value, color }) => (
    <Card style={[styles.statCard, { borderLeftColor: color, borderLeftWidth: 4 }]}>
      <View style={styles.statContent}>
        <MaterialCommunityIcons name={icon} size={28} color={color} />
        <View style={styles.statText}>
          <Text style={styles.statValue}>{value}</Text>
          <Text style={styles.statTitle}>{title}</Text>
        </View>
      </View>
    </Card>
  );

  const BookingItem = ({ item }) => (
    <Card pressable>
      <View style={styles.bookingHeader}>
        <Text style={styles.bookingDestination}>{item.package?.name}</Text>
        <View
          style={[
            styles.statusBadge,
            item.status === 'confirmed' && styles.statusActive,
            item.status === 'pending' && styles.statusPending,
            item.status === 'completed' && styles.statusCompleted,
          ]}
        >
          <Text style={styles.statusText}>{item.status?.toUpperCase()}</Text>
        </View>
      </View>
      <Text style={styles.bookingDate}>
        {new Date(item.startDate).toLocaleDateString()} -
        {new Date(item.endDate).toLocaleDateString()}
      </Text>
      <View style={styles.bookingFooter}>
        <Text style={styles.bookingPrice}>Rs. {item.totalPrice}</Text>
        <MaterialCommunityIcons name="chevron-right" size={24} color={colors.primary} />
      </View>
    </Card>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.glowOne} />
      <View style={styles.glowTwo} />
      <View style={styles.header}>
        <Text style={styles.greeting}>Welcome, {state.user?.name}!</Text>
        <Text style={styles.date}>{new Date().toLocaleDateString()}</Text>
      </View>

      <FlatList
        data={[
          {
            id: 'stats',
            render: () => (
              <View style={styles.statsContainer}>
                <StatCard
                  icon="calendar"
                  title="Total Bookings"
                  value={stats.totalBookings}
                  color={colors.primary}
                />
                <StatCard
                  icon="check-circle"
                  title="Active"
                  value={stats.activeBookings}
                  color={colors.success}
                />
                <StatCard
                  icon="checkmark-done-circle"
                  title="Completed"
                  value={stats.completedBookings}
                  color={colors.info}
                />
              </View>
            ),
          },
          {
            id: 'bookings-title',
            render: () => <Text style={styles.sectionTitle}>Recent Bookings</Text>,
          },
          ...bookings.map((b, idx) => ({
            id: `booking-${idx}`,
            render: () => <BookingItem item={b} />,
          })),
        ]}
        renderItem={({ item }) => item.render()}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={fetchDashboardData} />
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
  header: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
    backgroundColor: 'rgba(5, 46, 43, 0.72)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(16, 185, 129, 0.18)',
  },
  greeting: {
    ...typography.h3,
    color: colors.gray[50],
  },
  date: {
    ...typography.bodySm,
    color: colors.gray[400],
    marginTop: spacing.xs,
  },
  statsContainer: {
    marginVertical: spacing.lg,
  },
  statCard: {
    marginHorizontal: spacing.lg,
    backgroundColor: colors.surfaceStrong,
  },
  statContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statText: {
    marginLeft: spacing.md,
  },
  statValue: {
    ...typography.h3,
    color: colors.gray[50],
  },
  statTitle: {
    ...typography.bodySm,
    color: colors.gray[500],
  },
  sectionTitle: {
    ...typography.h4,
    color: colors.gray[50],
    marginHorizontal: spacing.lg,
    marginTop: spacing.lg,
    marginBottom: spacing.md,
  },
  listContent: {
    paddingBottom: spacing.lg,
  },
  bookingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  bookingDestination: {
    ...typography.body,
    fontWeight: '600',
    color: colors.gray[50],
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 20,
    backgroundColor: colors.gray[200],
    marginLeft: spacing.md,
  },
  statusActive: {
    backgroundColor: '#dcfce7',
  },
  statusPending: {
    backgroundColor: '#fef3c7',
  },
  statusCompleted: {
    backgroundColor: '#cffafe',
  },
  statusText: {
    ...typography.caption,
    fontWeight: '600',
    color: '#000',
  },
  bookingDate: {
    ...typography.bodySm,
    color: colors.gray[600],
    marginBottom: spacing.md,
  },
  bookingFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.gray[300],
  },
  bookingPrice: {
    ...typography.body,
    fontWeight: '600',
    color: colors.primary,
  },
  glowOne: {
    position: 'absolute',
    top: -80,
    left: -100,
    width: 240,
    height: 240,
    borderRadius: 240,
    backgroundColor: 'rgba(16, 185, 129, 0.08)',
  },
  glowTwo: {
    position: 'absolute',
    top: 320,
    right: -90,
    width: 180,
    height: 180,
    borderRadius: 180,
    backgroundColor: 'rgba(59, 130, 246, 0.06)',
  },
});

export default CustomerDashboard;
