import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator, RefreshControl, TouchableOpacity, Alert, TextInput } from 'react-native';
import api from '../../api/client';

type User = {
  id: string;
  full_name: string;
  email: string;
  role: string;
  phone: string;
  is_active: boolean;
  approval_status?: string;
};

export default function UserManagementScreen() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedRole, setSelectedRole] = useState<{ userId: string; role: string } | null>(null);

  const fetchUsers = async () => {
    try {
      const response = await api.get('/admin/users');
      setUsers(response.data);
    } catch (error) {
      console.error('Failed to fetch users', error);
      Alert.alert('Error', 'Could not load users');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchUsers();
  };

  const changeRole = async (userId: string, newRole: string) => {
    try {
      await api.put(`/admin/users/${userId}/role?new_role=${newRole}`);
      Alert.alert('Success', 'Role updated');
      fetchUsers();
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.detail || 'Failed to update role');
    }
    setSelectedRole(null);
  };

  const renderUser = ({ item }: { item: User }) => (
    <View style={styles.card}>
      <Text style={styles.name}>{item.full_name}</Text>
      <Text style={styles.detail}>Email: {item.email}</Text>
      <Text style={styles.detail}>Phone: {item.phone}</Text>
      <Text style={styles.detail}>Role: {item.role}</Text>
      <Text style={styles.detail}>Active: {item.is_active ? 'Yes' : 'No'}</Text>
      {item.approval_status && <Text style={styles.detail}>Approval: {item.approval_status}</Text>}
      <View style={styles.buttonRow}>
        <TouchableOpacity
          style={styles.roleButton}
          onPress={() => setSelectedRole({ userId: item.id, role: item.role })}
        >
          <Text style={styles.buttonText}>Change Role</Text>
        </TouchableOpacity>
      </View>
      {selectedRole?.userId === item.id && (
        <View style={styles.roleSelector}>
          {['admin', 'agent', 'buyer', 'farmer'].map((role) => (
            <TouchableOpacity
              key={role}
              style={styles.roleOption}
              onPress={() => changeRole(item.id, role)}
            >
              <Text>{role}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" /></View>;

  return (
    <FlatList
      data={users}
      keyExtractor={(item) => item.id}
      renderItem={renderUser}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      contentContainerStyle={styles.list}
    />
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  list: { padding: 16 },
  card: { backgroundColor: '#fff', borderRadius: 8, padding: 16, marginBottom: 12, elevation: 2 },
  name: { fontSize: 18, fontWeight: 'bold', marginBottom: 8 },
  detail: { fontSize: 14, color: '#555', marginBottom: 4 },
  buttonRow: { marginTop: 12 },
  roleButton: { backgroundColor: '#2196f3', padding: 8, borderRadius: 4, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: '600' },
  roleSelector: { flexDirection: 'row', justifyContent: 'space-around', marginTop: 8 },
  roleOption: { backgroundColor: '#e0e0e0', padding: 6, borderRadius: 4, minWidth: 60, alignItems: 'center' },
});
