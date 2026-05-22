import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator, RefreshControl, TouchableOpacity, Alert, TextInput } from 'react-native';
import api from '../../api/client';

type Harvest = { id: string; farmer_name: string; quantity_bags: number; payout_status: string };

export default function ManualPayoutScreen() {
  const [harvests, setHarvests] = useState<Harvest[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedHarvestId, setSelectedHarvestId] = useState<string | null>(null);

  const fetchHarvests = async () => {
    try {
      // Get all harvests? Backend endpoint may not exist. Use /admin/pending-harvests or similar.
      // For now, we assume there's an endpoint to list harvests with payout_status = 'PENDING_PAYOUT'.
      const response = await api.get('/admin/pending-harvests?payout_pending=true'); // adjust if needed
      setHarvests(response.data);
    } catch (error) {
      console.error('Failed to fetch harvests', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { fetchHarvests(); }, []);

  const onRefresh = () => { setRefreshing(true); fetchHarvests(); };

  const handlePayout = async (harvestId: string) => {
    Alert.alert('Confirm Payout', 'Pay farmer now?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Pay',
        onPress: async () => {
          try {
            await api.post(`/admin/payout-farmer/${harvestId}`);
            Alert.alert('Success', 'Payout completed');
            fetchHarvests();
          } catch (error: any) {
            Alert.alert('Error', error.response?.data?.detail || 'Payout failed');
          }
        },
      },
    ]);
  };

  const renderHarvest = ({ item }: { item: Harvest }) => (
    <View style={styles.card}>
      <Text style={styles.id}>Harvest #{item.id.slice(0,8)}</Text>
      <Text>Farmer: {item.farmer_name}</Text>
      <Text>Quantity: {item.quantity_bags} bags</Text>
      <Text>Payout Status: {item.payout_status}</Text>
      <TouchableOpacity style={styles.payoutButton} onPress={() => handlePayout(item.id)} disabled={item.payout_status === 'PAID'}>
        <Text style={styles.buttonText}>{item.payout_status === 'PAID' ? 'Already Paid' : 'Pay Now'}</Text>
      </TouchableOpacity>
    </View>
  );

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" /></View>;

  return (
    <FlatList
      data={harvests}
      keyExtractor={(item) => item.id}
      renderItem={renderHarvest}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      ListEmptyComponent={<Text style={styles.empty}>No pending payouts</Text>}
      contentContainerStyle={harvests.length === 0 ? styles.center : styles.list}
    />
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  list: { padding: 16 },
  card: { backgroundColor: '#fff', borderRadius: 8, padding: 16, marginBottom: 12, elevation: 2 },
  id: { fontSize: 16, fontWeight: 'bold', marginBottom: 8 },
  payoutButton: { backgroundColor: '#4caf50', padding: 10, borderRadius: 4, alignItems: 'center', marginTop: 12 },
  buttonText: { color: '#fff', fontWeight: '600' },
  empty: { textAlign: 'center', marginTop: 50, fontSize: 16, color: '#999' },
});
