import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Card from '../../components/ui/Card';
import { packageAPI } from '../../services/api';
import Button from '../../components/ui/Button';
import Toast from 'react-native-toast-message';
import { colors, spacing, typography } from '../../styles/theme';

const PlansScreen = ({ navigation }) => {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchPackages();
  }, []);

  const fetchPackages = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await packageAPI.getAll();
      setPackages(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error('Error fetching packages:', error);
      setError(error.response?.data?.message || 'Failed to load packages');
      Toast.show({
        type: 'error',
        text1: 'Packages unavailable',
        text2: error.response?.data?.message || 'Could not load packages right now',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleBooking = (item) => {
    navigation.navigate('BookingForm', { package: item });
  };

  const PackageCard = ({ item, onBook }) => (
    <Card style={styles.packageCard}>
      <View style={styles.packageHeader}>
        <View>
          <Text style={styles.packageName}>{item.name}</Text>
          <Text style={styles.packageDestination}>{item.destination}</Text>
        </View>
        <View style={styles.priceTag}>
          <Text style={styles.price}>Rs. {item.price}</Text>
          <Text style={styles.duration}>{item.duration} days</Text>
        </View>
      </View>

      <Text style={styles.description}>{item.description}</Text>

      <View style={styles.highlights}>
        {item.highlights?.map((highlight, idx) => (
          <Text key={idx} style={styles.highlight}>
            • {highlight}
          </Text>
        ))}
      </View>

      <Button
        title="Book Now"
        onPress={() => onBook(item)}
        fullWidth
        style={styles.bookButton}
      />
    </Card>
  );

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={packages}
        renderItem={({ item }) => (
          <PackageCard
            item={item}
            onBook={handleBooking}
          />
        )}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.title}>Available Packages</Text>
            <Text style={styles.subtitle}>Choose a package to continue to the booking form.</Text>
          </View>
        }
        ListEmptyComponent={
          loading ? (
            <View style={styles.stateBox}>
              <ActivityIndicator size="large" color={colors.primary} />
              <Text style={styles.stateText}>Loading packages...</Text>
            </View>
          ) : (
            <View style={styles.stateBox}>
              <Text style={styles.stateTitle}>{error ? 'No packages available' : 'No packages found'}</Text>
              <Text style={styles.stateText}>
                {error || 'Please refresh or contact support if this continues.'}
              </Text>
            </View>
          )
        }
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={fetchPackages} />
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
  header: {
    marginBottom: spacing.lg,
  },
  title: {
    ...typography.h3,
    color: colors.gray[50],
  },
  subtitle: {
    ...typography.bodySm,
    color: colors.gray[600],
    marginTop: spacing.xs,
  },
  stateBox: {
    paddingVertical: spacing.xl,
    alignItems: 'center',
  },
  stateTitle: {
    ...typography.h4,
    color: colors.gray[50],
    marginTop: spacing.md,
  },
  stateText: {
    ...typography.bodySm,
    color: colors.gray[600],
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  packageCard: {
    marginHorizontal: 0,
    marginBottom: spacing.lg,
  },
  packageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  packageName: {
    ...typography.h4,
    color: colors.gray[50],
  },
  packageDestination: {
    ...typography.bodySm,
    color: colors.gray[500],
    marginTop: spacing.xs,
  },
  priceTag: {
    alignItems: 'flex-end',
  },
  price: {
    ...typography.h4,
    color: colors.primary,
  },
  duration: {
    ...typography.bodySm,
    color: colors.gray[500],
    marginTop: spacing.xs,
  },
  description: {
    ...typography.bodySm,
    color: colors.gray[600],
    marginBottom: spacing.md,
  },
  highlights: {
    marginBottom: spacing.lg,
  },
  highlight: {
    ...typography.bodySm,
    color: colors.gray[700],
    marginBottom: spacing.xs,
  },
  bookButton: {
    marginTop: spacing.md,
  },
});

export default PlansScreen;
