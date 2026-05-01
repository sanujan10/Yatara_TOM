import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, typography, spacing } from '../../styles/theme';
import { packageAPI, vehicleAPI, bookingAPI, userAPI, profitAPI } from '../../services/api';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    packages: 0,
    vehicles: 0,
    bookings: 0,
    users: 0,
    totalProfit: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError(null);
      const [packagesRes, vehiclesRes, bookingsRes, usersRes, profitRes] = await Promise.all([
        packageAPI.getAll().catch(() => ({ data: [] })),
        vehicleAPI.getAll().catch(() => ({ data: [] })),
        bookingAPI.getAll().catch(() => ({ data: [] })),
        userAPI.getAll().catch(() => ({ data: [] })),
        profitAPI.getSummary().catch(() => ({ data: { totalAmount: 0 } })),
      ]);

      setStats({
        packages: packagesRes.data?.length || 0,
        vehicles: vehiclesRes.data?.length || 0,
        bookings: bookingsRes.data?.length || 0,
        users: usersRes.data?.length || 0,
        totalProfit: profitRes.data?.totalAmount || 0,
      });
    } catch (err) {
      console.error('Error fetching stats:', err);
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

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
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>Admin Dashboard</Text>
        
        {error && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        <View style={styles.statsGrid}>
          <StatCard 
            label="Packages" 
            value={stats.packages} 
            icon="📦" 
            color={colors.primary}
          />
          <StatCard 
            label="Vehicles" 
            value={stats.vehicles} 
            icon="🚗" 
            color={colors.success}
          />
          <StatCard 
            label="Bookings" 
            value={stats.bookings} 
            icon="📅" 
            color={colors.warning}
          />
          <StatCard 
            label="Users" 
            value={stats.users} 
            icon="👥" 
            color={colors.info}
          />
          <StatCard 
            label="Total Profit" 
            value={`LKR ${Math.round(stats.totalProfit).toLocaleString()}`}
            icon="💰" 
            color={colors.success}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const StatCard = ({ label, value, icon, color }) => (
  <View style={[styles.statCard, { borderLeftColor: color }]}>
    <Text style={styles.icon}>{icon}</Text>
    <Text style={styles.value}>{value}</Text>
    <Text style={styles.label}>{label}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xl,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    ...typography.h2,
    color: colors.gray[50],
    marginBottom: spacing.xl,
  },
  errorBox: {
    backgroundColor: colors.error,
    padding: spacing.md,
    borderRadius: 8,
    marginBottom: spacing.lg,
  },
  errorText: {
    color: 'white',
    ...typography.body,
  },
  statsGrid: {
    display: 'flex',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    justifyContent: 'space-between',
  },
  statCard: {
    width: '48%',
    backgroundColor: colors.surfaceStrong,
    padding: spacing.lg,
    borderRadius: 12,
    borderLeftWidth: 4,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  icon: {
    fontSize: 32,
    marginBottom: spacing.md,
  },
  value: {
    ...typography.h3,
    color: colors.gray[50],
    marginBottom: spacing.sm,
    fontSize: 16,
    flexWrap: 'wrap',
    textAlign: 'center',
  },
  label: {
    ...typography.caption,
    color: colors.gray[500],
  },
});

export default AdminDashboard;
