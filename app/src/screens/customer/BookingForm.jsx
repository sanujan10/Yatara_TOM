import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Alert, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import DateTimePicker from '@react-native-community/datetimepicker';
import { bookingAPI, packageAPI, vehicleAPI } from '../../services/api';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import { colors, spacing, typography } from '../../styles/theme';
import Toast from 'react-native-toast-message';

const BookingForm = ({ route, navigation }) => {
  const { package: selectedPackage, editingBooking } = route.params || {};
  const isEditMode = !!editingBooking;

  const [packageData, setPackageData] = useState(selectedPackage || (isEditMode ? editingBooking?.package || null : null));
  const [initialLoading, setInitialLoading] = useState(isEditMode && !selectedPackage);
  const [loading, setLoading] = useState(false);
  const [vehicles, setVehicles] = useState([]);
  const [selectedVehicle, setSelectedVehicle] = useState(isEditMode ? editingBooking?.vehicle?._id || editingBooking?.vehicle || null : null);
  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);

  const [formData, setFormData] = useState(() => ({
    startDate: isEditMode && editingBooking?.bookingDate ? new Date(editingBooking.bookingDate) : new Date(),
    endDate: isEditMode && editingBooking?.endDate ? new Date(editingBooking.endDate) : new Date(Date.now() + 24 * 60 * 60 * 1000),
    numberOfPeople: String(isEditMode ? editingBooking?.numberOfPeople || 1 : 1),
    pickupLocation: isEditMode ? editingBooking?.pickupLocation || '' : '',
    destination: isEditMode ? editingBooking?.destination || '' : selectedPackage?.destination || '',
    specialRequests: isEditMode ? editingBooking?.specialRequests || '' : '',
  }));

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  useEffect(() => {
    const fetchPackageDetails = async () => {
      if (!isEditMode) {
        setInitialLoading(false);
        return;
      }

      try {
        const existingPackage = editingBooking?.package;
        const packageId = typeof existingPackage === 'string' ? existingPackage : existingPackage?._id;

        if (packageId && (!existingPackage || !existingPackage.description || !existingPackage.destination || !existingPackage.price)) {
          const response = await packageAPI.getById(packageId);
          setPackageData(response.data);
        }
      } catch (error) {
        console.error('Error loading package details:', error);
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: 'Failed to load package details',
        });
      } finally {
        setInitialLoading(false);
      }
    };

    fetchPackageDetails();
  }, [editingBooking, isEditMode]);

  useEffect(() => {
    const fetchVehicles = async () => {
      try {
        const response = await vehicleAPI.getAll();
        const available = response.data.filter(vehicle => vehicle.isAvailable);
        setVehicles(available);

        if (!isEditMode && available.length > 0 && !selectedVehicle) {
          setSelectedVehicle(available[0]._id);
        }
      } catch (error) {
        console.error('Error fetching vehicles:', error);
      }
    };

    fetchVehicles();
  }, [isEditMode, selectedVehicle]);

  const canSubmit = useMemo(() => !!packageData && !!selectedVehicle, [packageData, selectedVehicle]);

  const calculateTotalPrice = () => {
    if (!packageData?.price) return 0;
    const days = Math.max(1, Math.ceil((formData.endDate - formData.startDate) / (1000 * 60 * 60 * 24)));
    const people = parseInt(formData.numberOfPeople, 10) || 1;
    return packageData.price * days * people;
  };

  const getTitle = () => (isEditMode ? 'Edit Booking' : 'New Booking');

  const submitBooking = async () => {
    if (!packageData) {
      Alert.alert('Error', 'Package not found');
      return;
    }

    if (!formData.pickupLocation.trim()) {
      Alert.alert('Error', 'Please enter pickup location');
      return;
    }

    if (!selectedVehicle) {
      Alert.alert('Error', 'Please select a vehicle');
      return;
    }

    if (formData.startDate >= formData.endDate) {
      Alert.alert('Error', 'End date must be after start date');
      return;
    }

    try {
      setLoading(true);

      const bookingData = {
        vehicle: selectedVehicle,
        bookingDate: formData.startDate.toISOString(),
        endDate: formData.endDate.toISOString(),
        numberOfPeople: parseInt(formData.numberOfPeople, 10) || 1,
        pickupLocation: formData.pickupLocation,
        destination: formData.destination,
        specialRequests: formData.specialRequests,
        totalPrice: calculateTotalPrice(),
      };

      if (isEditMode) {
        await bookingAPI.update(editingBooking._id, bookingData);
        Toast.show({
          type: 'success',
          text1: 'Booking Updated',
          text2: 'Your booking has been updated successfully',
        });
      } else {
        await bookingAPI.create({
          package: packageData._id,
          ...bookingData,
        });
        Toast.show({
          type: 'success',
          text1: 'Booking Successful',
          text2: 'Your booking has been created',
        });
      }

      navigation.navigate('MyBookings');
    } catch (error) {
      console.error('Booking error:', error);
      Toast.show({
        type: 'error',
        text1: isEditMode ? 'Update Failed' : 'Booking Failed',
        text2: error.response?.data?.message || (isEditMode ? 'Failed to update booking' : 'Failed to create booking'),
      });
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.content}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Loading booking details...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!packageData) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.content}>
          <Text style={styles.errorText}>Package not found</Text>
        </View>
      </SafeAreaView>
    );
  }

  const totalPrice = calculateTotalPrice();
  const durationDays = Math.max(1, Math.ceil((formData.endDate - formData.startDate) / (1000 * 60 * 60 * 24)));

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>{getTitle()}</Text>
        </View>

        <Card style={styles.summaryCard}>
          <Text style={styles.packageName}>{packageData.name || 'Package'}</Text>
          <Text style={styles.packageDestination}>{packageData.destination || 'Destination not set'}</Text>
          <Text style={styles.packageDescription}>{packageData.description || ''}</Text>
          <View style={styles.priceRow}>
            <Text style={styles.label}>Price per day:</Text>
            <Text style={styles.price}>LKR {Number(packageData.price || 0).toLocaleString()}</Text>
          </View>
        </Card>

        <Card style={styles.formCard}>
          <Text style={styles.sectionTitle}>Booking Details</Text>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Start Date</Text>
            <TouchableOpacity style={styles.dateButton} onPress={() => setShowStartDatePicker(true)}>
              <Text style={styles.dateButtonText}>{formData.startDate.toLocaleDateString()}</Text>
            </TouchableOpacity>
          </View>

          {showStartDatePicker && (
            <DateTimePicker
              value={formData.startDate}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={(event, selectedDate) => {
                if (Platform.OS === 'android') {
                  setShowStartDatePicker(false);
                }
                if (selectedDate) {
                  handleInputChange('startDate', selectedDate);
                }
                if (event.type === 'set' && Platform.OS === 'ios') {
                  setShowStartDatePicker(false);
                }
              }}
              minimumDate={new Date()}
            />
          )}

          <View style={styles.formGroup}>
            <Text style={styles.label}>End Date</Text>
            <TouchableOpacity style={styles.dateButton} onPress={() => setShowEndDatePicker(true)}>
              <Text style={styles.dateButtonText}>{formData.endDate.toLocaleDateString()}</Text>
            </TouchableOpacity>
          </View>

          {showEndDatePicker && (
            <DateTimePicker
              value={formData.endDate}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={(event, selectedDate) => {
                if (Platform.OS === 'android') {
                  setShowEndDatePicker(false);
                }
                if (selectedDate) {
                  handleInputChange('endDate', selectedDate);
                }
                if (event.type === 'set' && Platform.OS === 'ios') {
                  setShowEndDatePicker(false);
                }
              }}
              minimumDate={formData.startDate}
            />
          )}

          <View style={styles.infoBox}>
            <Text style={styles.infoText}>Duration: {durationDays} day{durationDays > 1 ? 's' : ''}</Text>
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Number of People</Text>
            <Input
              placeholder="Enter number of people"
              value={formData.numberOfPeople}
              onChangeText={(value) => handleInputChange('numberOfPeople', value)}
              keyboardType="numeric"
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Pickup Location *</Text>
            <Input
              placeholder="Enter pickup location"
              value={formData.pickupLocation}
              onChangeText={(value) => handleInputChange('pickupLocation', value)}
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Destination</Text>
            <Input
              placeholder="Destination"
              value={formData.destination}
              onChangeText={(value) => handleInputChange('destination', value)}
              editable={false}
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Select Vehicle</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.vehicleList}>
              {vehicles.length === 0 ? (
                <Text style={styles.noVehiclesText}>No vehicles available</Text>
              ) : (
                vehicles.map(vehicle => (
                  <TouchableOpacity
                    key={vehicle._id}
                    style={[styles.vehicleCard, selectedVehicle === vehicle._id && styles.vehicleCardSelected]}
                    onPress={() => setSelectedVehicle(vehicle._id)}
                  >
                    <Text style={styles.vehicleModel}>{vehicle.model}</Text>
                    <Text style={styles.vehicleCapacity}>Cap: {vehicle.capacity}</Text>
                  </TouchableOpacity>
                ))
              )}
            </ScrollView>
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Special Requests (Optional)</Text>
            <Input
              placeholder="Any special requirements?"
              value={formData.specialRequests}
              onChangeText={(value) => handleInputChange('specialRequests', value)}
              multiline
              numberOfLines={3}
            />
          </View>
        </Card>

        <Card style={styles.summaryCard}>
          <Text style={styles.sectionTitle}>Summary</Text>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Package:</Text>
            <Text style={styles.summaryValue}>{packageData.name || 'Package'}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Duration:</Text>
            <Text style={styles.summaryValue}>{durationDays} days</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Guests:</Text>
            <Text style={styles.summaryValue}>{formData.numberOfPeople} people</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.summaryRow}>
            <Text style={styles.totalLabel}>Total Price:</Text>
            <Text style={styles.totalPrice}>LKR {Number(totalPrice).toLocaleString()}</Text>
          </View>
        </Card>

        <View style={styles.buttonContainer}>
          <Button
            title={loading ? (isEditMode ? 'Updating...' : 'Booking...') : (isEditMode ? 'Update Booking' : 'Confirm Booking')}
            onPress={submitBooking}
            disabled={loading || !canSubmit}
            fullWidth
          />
          <Button
            title="Cancel"
            onPress={() => navigation.goBack()}
            disabled={loading}
            fullWidth
            style={styles.cancelButton}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  headerTitle: {
    ...typography.h3,
    color: colors.gray[50],
  },
  loadingText: {
    ...typography.body,
    color: colors.gray[600],
    marginTop: spacing.md,
  },
  errorText: {
    ...typography.h3,
    color: colors.error,
  },
  summaryCard: {
    margin: spacing.lg,
    marginBottom: spacing.md,
  },
  packageName: {
    ...typography.h2,
    color: colors.gray[50],
    marginBottom: spacing.sm,
  },
  packageDestination: {
    ...typography.body,
    color: colors.primary,
    marginBottom: spacing.sm,
    fontWeight: '600',
  },
  packageDescription: {
    ...typography.body,
    color: colors.gray[600],
    marginBottom: spacing.md,
  },
  formCard: {
    margin: spacing.lg,
    marginBottom: spacing.md,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.gray[50],
    marginBottom: spacing.md,
  },
  formGroup: {
    marginBottom: spacing.lg,
  },
  label: {
    ...typography.body,
    color: colors.gray[500],
    fontWeight: '600',
    marginBottom: spacing.sm,
  },
  dateButton: {
    borderWidth: 1,
    borderColor: colors.gray[300],
    borderRadius: 8,
    padding: spacing.md,
    backgroundColor: colors.surfaceStrong,
  },
  dateButtonText: {
    ...typography.body,
    color: colors.gray[50],
  },
  infoBox: {
    backgroundColor: colors.info,
    padding: spacing.md,
    borderRadius: 8,
    marginBottom: spacing.lg,
  },
  infoText: {
    ...typography.body,
    color: 'white',
    fontWeight: '600',
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.md,
  },
  price: {
    ...typography.h3,
    color: colors.primary,
    fontWeight: 'bold',
  },
  vehicleList: {
    marginTop: spacing.sm,
  },
  vehicleCard: {
    borderWidth: 2,
    borderColor: colors.gray[300],
    borderRadius: 8,
    padding: spacing.md,
    marginRight: spacing.md,
    minWidth: 120,
    backgroundColor: colors.surfaceStrong,
  },
  vehicleCardSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primary + '10',
  },
  vehicleModel: {
    ...typography.body,
    color: colors.gray[50],
    fontWeight: '600',
    marginBottom: spacing.sm,
  },
  vehicleCapacity: {
    ...typography.caption,
    color: colors.gray[600],
  },
  noVehiclesText: {
    ...typography.body,
    color: colors.error,
    padding: spacing.md,
  },
  divider: {
    height: 1,
    backgroundColor: colors.gray[200],
    marginVertical: spacing.md,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  summaryLabel: {
    ...typography.body,
    color: colors.gray[600],
  },
  summaryValue: {
    ...typography.body,
    color: colors.gray[50],
    fontWeight: '600',
  },
  totalLabel: {
    ...typography.h3,
    color: colors.gray[50],
    fontWeight: 'bold',
  },
  totalPrice: {
    ...typography.h3,
    color: colors.primary,
    fontWeight: 'bold',
  },
  buttonContainer: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  cancelButton: {
    backgroundColor: colors.gray[200],
  },
});

export default BookingForm;