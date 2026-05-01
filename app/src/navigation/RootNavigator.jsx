import React, { useContext } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { ActivityIndicator, View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import AuthContext from '../context/AuthContext';
import { colors, typography } from '../styles/theme';

// Auth Screens
import SignInScreen from '../screens/auth/SignInScreen';
import SignUpScreen from '../screens/auth/SignUpScreen';

// Customer Screens
import CustomerDashboard from '../screens/customer/Dashboard';
import PlansScreen from '../screens/customer/Plans';
import BookingForm from '../screens/customer/BookingForm';
import MyBookingsScreen from '../screens/customer/MyBookings';
import ProfileScreen from '../screens/customer/Profile';

// Staff Screens
import StaffDashboard from '../screens/staff/Dashboard';
import StaffBookings from '../screens/staff/Bookings';
import StaffCustomers from '../screens/staff/Customers';
import StaffPackages from '../screens/staff/Packages';
import StaffVehicles from '../screens/staff/Vehicles';

// Admin Screens
import AdminDashboard from '../screens/admin/Dashboard';
import AdminBookings from '../screens/admin/Bookings';
import AdminUsers from '../screens/admin/Users';
import AdminPackages from '../screens/admin/Packages';
import AdminVehicles from '../screens/admin/Vehicles';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const LogoutButton = ({ onPress }) => (
  <TouchableOpacity onPress={onPress} style={styles.logoutButton}>
    <MaterialCommunityIcons name="logout" size={20} color="#FCA5A5" />
    <Text style={styles.logoutText}>Logout</Text>
  </TouchableOpacity>
);

const createTabOptions = (signOut, route, headerStyle = {}) => ({
  tabBarIcon: ({ focused, color, size }) => {
    let iconName;
    if (route.name === 'Dashboard') {
      iconName = focused ? 'home' : 'home-outline';
    } else if (route.name === 'Plans') {
      iconName = focused ? 'package' : 'package-variant';
    } else if (route.name === 'MyBookings') {
      iconName = focused ? 'calendar' : 'calendar-outline';
    } else if (route.name === 'Profile') {
      iconName = focused ? 'account' : 'account-outline';
    } else if (route.name === 'Bookings') {
      iconName = focused ? 'calendar' : 'calendar-outline';
    } else if (route.name === 'Customers') {
      iconName = focused ? 'people' : 'people-outline';
    } else if (route.name === 'Packages') {
      iconName = focused ? 'package' : 'package-variant';
    } else if (route.name === 'Vehicles') {
      iconName = focused ? 'truck' : 'truck-outline';
    } else if (route.name === 'Users') {
      iconName = focused ? 'account-multiple' : 'account-multiple-outline';
    }
    return <MaterialCommunityIcons name={iconName} size={size} color={color} />;
  },
  tabBarActiveTintColor: colors.primary,
  tabBarInactiveTintColor: colors.gray[500],
  headerShown: true,
  headerStyle,
  headerTintColor: colors.gray[50],
  headerRight: () => <LogoutButton onPress={signOut} />,
  headerTitleStyle: {
    ...typography.h4,
    color: colors.gray[50],
  },
});

const AuthNavigator = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        animationEnabled: true,
      }}
    >
      <Stack.Screen name="SignIn" component={SignInScreen} />
      <Stack.Screen name="SignUp" component={SignUpScreen} />
    </Stack.Navigator>
  );
};

const PlanStack = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="PlansMain" component={PlansScreen} />
      <Stack.Screen 
        name="BookingForm" 
        component={BookingForm}
        options={{
          headerShown: true,
          title: 'New Booking',
          headerStyle: {
            backgroundColor: colors.surfaceStrong,
          },
          headerTintColor: colors.gray[50],
          headerTitleStyle: {
            ...typography.h4,
            color: colors.gray[50],
          },
        }}
      />
    </Stack.Navigator>
  );
};

const CustomerTabs = () => {
  const { signOut } = useContext(AuthContext);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        ...createTabOptions(signOut, route, { backgroundColor: colors.surfaceStrong }),
        tabBarStyle: styles.tabBar,
        sceneContainerStyle: styles.scene,
      })}
    >
      <Tab.Screen
        name="Dashboard"
        component={CustomerDashboard}
        options={{ title: 'Dashboard' }}
      />
      <Tab.Screen name="Plans" component={PlanStack} options={{ title: 'Packages' }} />
      <Tab.Screen
        name="MyBookings"
        component={MyBookingsScreen}
        options={{ title: 'My Bookings' }}
      />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: 'Profile' }} />
    </Tab.Navigator>
  );
};

const StaffTabs = () => {
  const { signOut } = useContext(AuthContext);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        ...createTabOptions(signOut, route, { backgroundColor: colors.surfaceStrong }),
        tabBarStyle: styles.tabBar,
        sceneContainerStyle: styles.scene,
      })}
    >
      <Tab.Screen
        name="Dashboard"
        component={StaffDashboard}
        options={{ title: 'Dashboard' }}
      />
      <Tab.Screen
        name="Bookings"
        component={StaffBookings}
        options={{ title: 'Bookings' }}
      />
      <Tab.Screen
        name="Customers"
        component={StaffCustomers}
        options={{ title: 'Customers' }}
      />
      <Tab.Screen
        name="Packages"
        component={StaffPackages}
        options={{ title: 'Packages' }}
      />
      <Tab.Screen
        name="Vehicles"
        component={StaffVehicles}
        options={{ title: 'Vehicles' }}
      />
    </Tab.Navigator>
  );
};

const AdminTabs = () => {
  const { signOut } = useContext(AuthContext);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        ...createTabOptions(signOut, route, { backgroundColor: colors.surfaceStrong }),
        tabBarStyle: styles.tabBar,
        sceneContainerStyle: styles.scene,
      })}
    >
      <Tab.Screen
        name="Dashboard"
        component={AdminDashboard}
        options={{ title: 'Dashboard' }}
      />
      <Tab.Screen
        name="Bookings"
        component={AdminBookings}
        options={{ title: 'Bookings' }}
      />
      <Tab.Screen
        name="Users"
        component={AdminUsers}
        options={{ title: 'Users' }}
      />
      <Tab.Screen
        name="Packages"
        component={AdminPackages}
        options={{ title: 'Packages' }}
      />
      <Tab.Screen
        name="Vehicles"
        component={AdminVehicles}
        options={{ title: 'Vehicles' }}
      />
    </Tab.Navigator>
  );
};

export const RootNavigator = () => {
  const { state } = useContext(AuthContext);
  const { isLoading, user } = state;

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!user) {
    return <AuthNavigator />;
  }

  // Route based on user role
  if (user.role === 'customer') {
    return <CustomerTabs />;
  } else if (user.role === 'staff') {
    return <StaffTabs />;
  } else if (user.role === 'admin') {
    return <AdminTabs />;
  }

  return <AuthNavigator />;
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  logoutButton: {
    marginRight: 14,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 9999,
    borderWidth: 1,
    borderColor: 'rgba(248, 113, 113, 0.25)',
    backgroundColor: 'rgba(127, 29, 29, 0.22)',
  },
  logoutText: {
    marginLeft: 6,
    color: '#FCA5A5',
    fontWeight: '700',
    ...typography.bodySm,
  },
  tabBar: {
    backgroundColor: 'rgba(5, 46, 43, 0.9)',
    borderTopColor: 'rgba(16, 185, 129, 0.22)',
    borderTopWidth: 1,
    paddingTop: 6,
    paddingBottom: 8,
    height: 70,
  },
  scene: {
    backgroundColor: colors.background,
  },
});
