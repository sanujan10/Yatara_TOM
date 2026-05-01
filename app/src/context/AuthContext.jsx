import React, { createContext, useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authAPI } from '../services/api';
import Toast from 'react-native-toast-message';

export const AuthContext = createContext();

export const AuthContextProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSignout, setIsSignout] = useState(false);

  const persistUser = useCallback(async (userData) => {
    setUser(userData);
    await AsyncStorage.setItem('user', JSON.stringify(userData));
  }, []);

  // Bootstrap async data
  useEffect(() => {
    const bootstrapAsync = async () => {
      try {
        const savedUser = await AsyncStorage.getItem('user');
        const token = await AsyncStorage.getItem('authToken');

        if (savedUser && token) {
          setUser(JSON.parse(savedUser));
        }
      } catch (e) {
        console.error('Restoring token failed:', e);
      } finally {
        setIsLoading(false);
      }
    };

    bootstrapAsync();
  }, []);

  const authContext = {
    refreshProfile: useCallback(async () => {
      try {
        const response = await authAPI.getProfile();
        const profile = response.data;
        await persistUser(profile);
        return profile;
      } catch (error) {
        console.error('Refresh profile failed:', error);
        throw error;
      }
    }, [persistUser]),

    updateProfile: useCallback(async (profileData) => {
      try {
        const response = await authAPI.updateProfile(profileData);
        const updatedUser = response.data;
        await persistUser(updatedUser);
        Toast.show({
          type: 'success',
          text1: 'Profile Updated',
          text2: 'Your profile has been saved successfully',
        });
        return { success: true, user: updatedUser };
      } catch (error) {
        const message = error.response?.data?.message || 'Profile update failed';
        Toast.show({
          type: 'error',
          text1: 'Update Failed',
          text2: message,
        });
        return { success: false, error: message };
      }
    }, [persistUser]),

    changePassword: useCallback(async (passwordData) => {
      try {
        await authAPI.changePassword(passwordData);
        Toast.show({
          type: 'success',
          text1: 'Password Changed',
          text2: 'Your password has been updated',
        });
        return { success: true };
      } catch (error) {
        const message = error.response?.data?.message || 'Password change failed';
        Toast.show({
          type: 'error',
          text1: 'Change Failed',
          text2: message,
        });
        return { success: false, error: message };
      }
    }, []),

    signIn: useCallback(
      async (email, password) => {
        setIsLoading(true);
        try {
          const response = await authAPI.login({ email, password });
          const token = response.data?.token;
          const userData = response.data?.user || {
            _id: response.data?._id,
            name: response.data?.name,
            email: response.data?.email,
            phone: response.data?.phone,
            role: response.data?.role,
          };

          await AsyncStorage.setItem('authToken', token);
          await AsyncStorage.setItem('user', JSON.stringify(userData));

          await persistUser(userData);
          Toast.show({
            type: 'success',
            text1: 'Login Successful',
            text2: `Welcome ${userData.name}!`,
          });
          return { success: true };
        } catch (error) {
          const message = error.response?.data?.message || 'Login failed';
          Toast.show({
            type: 'error',
            text1: 'Login Failed',
            text2: message,
          });
          return { success: false, error: message };
        } finally {
          setIsLoading(false);
        }
      },
      [persistUser]
    ),

    signUp: useCallback(
      async (formData) => {
        setIsLoading(true);
        try {
          const response = await authAPI.signup(formData);
          const token = response.data?.token;
          const userData = response.data?.user || {
            _id: response.data?._id,
            name: response.data?.name,
            email: response.data?.email,
            phone: response.data?.phone,
            role: response.data?.role,
          };

          await AsyncStorage.setItem('authToken', token);
          await AsyncStorage.setItem('user', JSON.stringify(userData));

          await persistUser(userData);
          Toast.show({
            type: 'success',
            text1: 'Signup Successful',
            text2: `Welcome ${userData.name}!`,
          });
          return { success: true };
        } catch (error) {
          const message = error.response?.data?.message || 'Signup failed';
          Toast.show({
            type: 'error',
            text1: 'Signup Failed',
            text2: message,
          });
          return { success: false, error: message };
        } finally {
          setIsLoading(false);
        }
      },
      [persistUser]
    ),

    signOut: useCallback(async () => {
      setIsLoading(true);
      try {
        await authAPI.logout();
        await AsyncStorage.removeItem('authToken');
        await AsyncStorage.removeItem('user');
        setUser(null);
        setIsSignout(true);
        Toast.show({
          type: 'success',
          text1: 'Logged Out',
          text2: 'See you soon!',
        });
      } catch (error) {
        console.error('Logout error:', error);
      } finally {
        setIsLoading(false);
      }
    }, []),

    state: {
      isLoading,
      isSignout,
      userToken: user ? 'token' : null,
      user,
    },
  };

  return <AuthContext.Provider value={authContext}>{children}</AuthContext.Provider>;
};

export default AuthContext;
