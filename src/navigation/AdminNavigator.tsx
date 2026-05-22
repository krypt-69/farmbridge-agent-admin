import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { AdminTabParamList } from './types';
import UserManagementScreen from '../screens/admin/UserManagementScreen';
import PendingFarmersScreen from '../screens/admin/PendingFarmersScreen';
import ShipmentControlScreen from '../screens/admin/ShipmentControlScreen';
import ManualShipmentScreen from '../screens/admin/ManualShipmentScreen';
import ManualOrdersScreen from '../screens/admin/ManualOrdersScreen';
import ManualPayoutScreen from '../screens/admin/ManualPayoutScreen';
import DepositScreen from '../screens/admin/DepositScreen';
import AuditLogsScreen from '../screens/admin/AuditLogsScreen';
import PricingScreen from '../screens/admin/PricingScreen';
import ProfileScreen from '../screens/admin/ProfileScreen';

const Tab = createBottomTabNavigator<AdminTabParamList>();

export default function AdminNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap = 'help-circle';
          if (route.name === 'UserManagement') iconName = 'people-outline';
          else if (route.name === 'PendingFarmers') iconName = 'hourglass-outline';
          else if (route.name === 'ShipmentControl') iconName = 'git-branch-outline';
          else if (route.name === 'ManualShipment') iconName = 'construct-outline';
          else if (route.name === 'ManualOrders') iconName = 'cart-outline';
          else if (route.name === 'ManualPayout') iconName = 'cash-outline';
          else if (route.name === 'Deposit') iconName = 'wallet-outline';
          else if (route.name === 'AuditLogs') iconName = 'document-text-outline';
          else if (route.name === 'Pricing') iconName = 'pricetag-outline';
          else if (route.name === 'Profile') iconName = 'person-outline';
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#2e7d32',
        tabBarInactiveTintColor: 'gray',
        headerShown: false,
      })}
    >
      <Tab.Screen name="UserManagement" component={UserManagementScreen} options={{ title: 'Users' }} />
      <Tab.Screen name="PendingFarmers" component={PendingFarmersScreen} options={{ title: 'Pending Farmers' }} />
      <Tab.Screen name="ShipmentControl" component={ShipmentControlScreen} options={{ title: 'Shipments' }} />
      <Tab.Screen name="ManualShipment" component={ManualShipmentScreen} options={{ title: 'Manual Shipment' }} />
      <Tab.Screen name="ManualOrders" component={ManualOrdersScreen} options={{ title: 'Manual Orders' }} />
      <Tab.Screen name="ManualPayout" component={ManualPayoutScreen} options={{ title: 'Manual Payout' }} />
      <Tab.Screen name="Deposit" component={DepositScreen} options={{ title: 'Deposit' }} />
      <Tab.Screen name="AuditLogs" component={AuditLogsScreen} options={{ title: 'Audit' }} />
      <Tab.Screen name="Pricing" component={PricingScreen} options={{ title: 'Pricing' }} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}