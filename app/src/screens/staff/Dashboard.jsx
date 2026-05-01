import React, { useState, useEffect, useContext } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Card from '../../components/ui/Card';
import AuthContext from '../../context/AuthContext';
import { bookingAPI } from '../../services/api';
import { colors, spacing, typography } from '../../styles/theme';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const StaffDashboard = () => {
  const { state } = useContext(AuthContext);
  const [stats, setStats] = useState({
    totalBookings: 0,
    pendingBookings: 0,
    activeBookings: 0,
    completedBookings: 0,
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const response = await bookingAPI.getAll();
      const bookings = response.data;

      setStats({
        totalBookings: bookings.length,
        pendingBookings: bookings.filter((b) => b.status === 'pending').length,
        activeBookings: bookings.filter((b) => b.status === 'confirmed').length,
        completedBookings: bookings.filter((b) => b.status === 'completed').length,
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ icon, title, value, color }) => (
    <Card style={styles.statCard}>
      <View style={styles.statContent}>
        <View style={[styles.iconContainer, { backgroundColor: `${color}20` }]}>
          <MaterialCommunityIcons name={icon} size={24} color={color} />
        </View>
        <View style={styles.statText}>
          <Text style={styles.statValue}>{value}</Text>
          <Text style={styles.statTitle}>{title}</Text>
        </View>
      </View>
    </Card>
  );

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={[
          {
            id: 'header',
            render: () => (
              <View style={styles.header}>
                <Text style={styles.greeting}>Welcome, {state.user?.name}</Text>
                <Text style={styles.subtitle}>Staff Dashboard</Text>
              </View>
            ),
          },
          {
            id: 'stats',
            render: () => (
              <View style={styles.statsGrid}>
                <StatCard
                  icon="calendar"
                  title="Total Bookings"
                  value={stats.totalBookings}
                  color={colors.primary}
                />
                <StatCard
                  icon="clock"
                  title="Pending"
                  value={stats.pendingBookings}
                  color={colors.warning}
                />
                <StatCard
                  icon="play-circle"
                  title="Active"
                  value={stats.activeBookings}
                  color={colors.success}
                />
                <StatCard
                  icon="check-circle"
                  title="Completed"
                  value={stats.completedBookings}
                  color={colors.info}
                />
              </View>
            ),
          },
        ]}
        renderItem={({ item }) => item.render()}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={fetchStats} />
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
    backgroundColor: colors.surfaceStrong,
  },
  greeting: {
    ...typography.h3,
    color: colors.gray[50],
  },
  subtitle: {
    ...typography.bodySm,
    color: colors.gray[400],
    marginTop: spacing.xs,
  },
  listContent: {
    paddingBottom: spacing.lg,
  },
  statsGrid: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  statCard: {
    marginHorizontal: 0,
  },
  statContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  statText: {
    flex: 1,
  },
  statValue: {
    ...typography.h3,
    color: colors.gray[50],
  },
  statTitle: {
    ...typography.bodySm,
    color: colors.gray[500],
    marginTop: spacing.xs,
  },
});

export default StaffDashboard;
