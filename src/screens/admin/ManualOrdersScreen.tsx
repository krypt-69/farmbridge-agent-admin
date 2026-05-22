import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator, RefreshControl, TouchableOpacity, Alert } from 'react-native';
import api from '../../api/client';

type Order = { id: string; quantity_bags: number; delivery_location: string; payment_mode: string; created_at: string; buyer_id: string };

export default function ManualOrdersScreen() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchOrders = async () => {
    try {
      const response = await api.get('/admin/manual-orders');
      setOrders(response.data);
    } catch (error) {
      console.error('Failed to fetch manual orders', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { fetchOrders(); }, []);

  const onRefresh = () => { setRefreshing(true); fetchOrders(); };

  const convertToEscrow = async (orderId: string) => {
    Alert.alert('Convert to Escrow', 'This will reserve funds from buyer wallet. Proceed?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Convert',
        onPress: async () => {
          try {
            await api.post(`/admin/orders/${orderId}/convert-to-escrow`);
            Alert.alert('Success', 'Order converted to escrow');
            fetchOrders();
          } catch (error: any) {
            Alert.alert('Error', error.response?.data?.detail || 'Conversion failed');
          }
        },
      },
    ]);
  };

  const renderOrder = ({ item }: { item: Order }) => (
    <View style={styles.card}>
      <Text style={styles.id}>Order #{item.id.slice(0,8)}</Text>
      <Text>Buyer: {item.buyer_id.slice(0,8)}</Text>
      <Text>Quantity: {item.quantity_bags} bags</Text>
      <Text>Delivery: {item.delivery_location}</Text>
      <Text>Payment: {item.payment_mode}</Text>
      <Text>Created: {new Date(item.created_at).toLocaleDateString()}</Text>
      <TouchableOpacity style={styles.convertButton} onPress={() => convertToEscrow(item.id)}>
        <Text style={styles.buttonText}>Convert to Escrow</Text>
      </TouchableOpacity>
    </View>
  );

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" /></View>;

  return (
    <FlatList
      data={orders}
      keyExtractor={(item) => item.id}
      renderItem={renderOrder}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      ListEmptyComponent={<Text style={styles.empty}>No manual orders</Text>}
      contentContainerStyle={orders.length === 0 ? styles.center : styles.list}
    />
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  list: { padding: 16 },
  card: { backgroundColor: '#fff', borderRadius: 8, padding: 16, marginBottom: 12, elevation: 2 },
  id: { fontSize: 16, fontWeight: 'bold', marginBottom: 8 },
  convertButton: { backgroundColor: '#ff9800', padding: 10, borderRadius: 4, alignItems: 'center', marginTop: 12 },
  buttonText: { color: '#fff', fontWeight: '600' },
  empty: { textAlign: 'center', marginTop: 50, fontSize: 16, color: '#999' },
});
