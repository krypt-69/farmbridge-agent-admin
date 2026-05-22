import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator, RefreshControl, TouchableOpacity, Alert } from 'react-native';
import api from '../../api/client';

type Farmer = {
  id: string;
  full_name: string;
  phone: string;
  approval_status: string;
  created_at: string;
};

export default function PendingFarmersScreen() {
  const [farmers, setFarmers] = useState<Farmer[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchPendingFarmers = async () => {
    try {
      const response = await api.get('/admin/pending-farmers');
      setFarmers(response.data);
    } catch (error) {
      console.error('Failed to fetch pending farmers', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchPendingFarmers();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchPendingFarmers();
  };

  const handleApprove = async (userId: string) => {
    try {
      await api.post(`/admin/approve-farmer/${userId}`);
      Alert.alert('Success', 'Farmer approved');
      fetchPendingFarmers();
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.detail || 'Approval failed');
    }
  };

  const handleReject = async (userId: string) => {
    try {
      await api.post(`/admin/reject-farmer/${userId}`);
      Alert.alert('Success', 'Farmer rejected');
      fetchPendingFarmers();
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.detail || 'Rejection failed');
    }
  };

  const renderFarmer = ({ item }: { item: Farmer }) => (
    <View style={styles.card}>
      <Text style={styles.name}>{item.full_name}</Text>
      <Text style={styles.detail}>Phone: {item.phone}</Text>
      <Text style={styles.detail}>Status: {item.approval_status}</Text>
      <Text style={styles.detail}>Registered: {new Date(item.created_at).toLocaleDateString()}</Text>
      <View style={styles.buttonRow}>
        <TouchableOpacity style={styles.approveButton} onPress={() => handleApprove(item.id)}>
          <Text style={styles.buttonText}>Approve</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.rejectButton} onPress={() => handleReject(item.id)}>
          <Text style={styles.buttonText}>Reject</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" /></View>;

  return (
    <FlatList
      data={farmers}
      keyExtractor={(item) => item.id}
      renderItem={renderFarmer}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      ListEmptyComponent={<Text style={styles.empty}>No pending farmers</Text>}
      contentContainerStyle={farmers.length === 0 ? styles.center : styles.list}
    />
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  list: { padding: 16 },
  card: { backgroundColor: '#fff', borderRadius: 8, padding: 16, marginBottom: 12, elevation: 2 },
  name: { fontSize: 18, fontWeight: 'bold', marginBottom: 8 },
  detail: { fontSize: 14, color: '#555', marginBottom: 4 },
  buttonRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
  approveButton: { backgroundColor: '#4caf50', padding: 8, borderRadius: 4, flex: 1, marginRight: 8, alignItems: 'center' },
  rejectButton: { backgroundColor: '#f44336', padding: 8, borderRadius: 4, flex: 1, marginLeft: 8, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: '600' },
  empty: { textAlign: 'center', marginTop: 50, fontSize: 16, color: '#999' },
});
