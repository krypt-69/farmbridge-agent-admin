import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import PendingShipmentsScreen from '../screens/agent/PendingShipmentsScreen';
import VerificationFormScreen from '../screens/agent/VerificationFormScreen';
import RegisterFarmerScreen from '../screens/agent/RegisterFarmerScreen';
import MyVerificationsScreen from '../screens/agent/MyVerificationsScreen';
import ProfileScreen from '../screens/agent/ProfileScreen';

const Tab = createBottomTabNavigator();
const VerificationStack = createNativeStackNavigator();

function VerificationStackScreen() {
  return (
    <VerificationStack.Navigator>
      <VerificationStack.Screen name="PendingShipments" component={PendingShipmentsScreen} options={{ title: 'Pending Shipments' }} />
      <VerificationStack.Screen name="VerificationForm" component={VerificationFormScreen} options={{ title: 'Verification' }} />
    </VerificationStack.Navigator>
  );
}

export default function AgentNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap = 'help-circle';
          if (route.name === 'Verifications') iconName = 'checkbox-outline';
          else if (route.name === 'RegisterFarmer') iconName = 'person-add-outline';
          else if (route.name === 'MyReports') iconName = 'document-text-outline';
          else if (route.name === 'Profile') iconName = 'person-outline';
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#2e7d32',
        tabBarInactiveTintColor: 'gray',
        headerShown: false,
      })}
    >
      <Tab.Screen name="Verifications" component={VerificationStackScreen} options={{ title: 'Verifications' }} />
      <Tab.Screen name="RegisterFarmer" component={RegisterFarmerScreen} options={{ title: 'Register Farmer' }} />
      <Tab.Screen name="MyReports" component={MyVerificationsScreen} options={{ title: 'My Reports' }} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
