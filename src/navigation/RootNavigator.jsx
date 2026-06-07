import React from 'react';
import BottomTabNavigator from './BottomTabNavigator';
import AuthNavigator from './AuthNavigator';
import {useAuth} from '../context/AuthContext';

export default function RootNavigator() {
  const {isLoggedIn} = useAuth();
  return isLoggedIn ? <BottomTabNavigator /> : <AuthNavigator />;
}
