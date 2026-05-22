import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import api from '../../api/client';

type Shipment = {
  id: string;
  status: string;
  region: string;
  crop: string;
  target_quantity_bags: number;
  created_at: string;
};

export default function PendingShipmentsScreen() {
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const navigation = useNavigation();

  const fetchShipments = async () => {
    try {
      // Get shipments with status 'verifying' (or any status that requires agent action)
      const response = await api.get('/shipments/?status=verifying');
      setShipments(response.data || []);
    } catch (error) {
      console.error('Failed to fetch shipments', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchShipments();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchShipments();
  };

  const handleSelectShipment = (shipmentId: string) => {
    navigation.navigate('VerificationForm', { shipmentId });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'verifying': return '#9c27b0';
      default: return '#ff9800';
    }
  };

  const renderShipment = ({ item }: { item: Shipment }) => (
    <TouchableOpacity style={styles.card} onPress={() => handleSelectShipment(item.id)}>
      <View style={styles.header}>
        <Text style={styles.id}>Shipment #{item.id.slice(0, 8)}</Text>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <Text style={styles.statusText}>{item.status.toUpperCase()}</Text>
        </View>
      </View>
      <Text style={styles.detail}>Region: {item.region}</Text>
      <Text style={styles.detail}>Crop: {item.crop}</Text>
      <Text style={styles.detail}>Target: {item.target_quantity_bags} bags</Text>
      <Text style={styles.date}>Created: {new Date(item.created_at).toLocaleDateString()}</Text>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <FlatList
      data={shipments}
      keyExtractor={(item) => item.id}
      renderItem={renderShipment}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      ListEmptyComponent={<Text style={styles.empty}>No pending verifications</Text>}
      contentContainerStyle={shipments.length === 0 ? styles.center : styles.list}
    />
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  list: { padding: 16 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  id: { fontSize: 14, fontWeight: 'bold', color: '#333' },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
  statusText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
  detail: { fontSize: 14, color: '#555', marginBottom: 4 },
  date: { fontSize: 12, color: '#999', marginTop: 8 },
  empty: { textAlign: 'center', marginTop: 50, fontSize: 16, color: '#999' },
});
