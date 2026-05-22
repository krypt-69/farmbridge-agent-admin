import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  Image,
  ScrollView,
} from 'react-native';
import api from '../../api/client';

type Verification = {
  id: string;
  farmer_id: string;
  farmer_name?: string;
  claimed_quantity_bags: number;
  actual_quantity_bags: number;
  status: string;
  quality_notes: string;
  image_urls: string[];
  created_at: string;
};

export default function MyVerificationsScreen() {
  const [verifications, setVerifications] = useState<Verification[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchVerifications = async () => {
    try {
      const response = await api.get('/verifications/');
      setVerifications(response.data || []);
    } catch (error) {
      console.error('Failed to fetch verifications', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchVerifications();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchVerifications();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return '#ff9800';
      case 'approved': return '#4caf50';
      case 'adjusted': return '#2196f3';
      case 'rejected': return '#f44336';
      default: return '#9e9e9e';
    }
  };

  const renderItem = ({ item }: { item: Verification }) => (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.id}>Report #{item.id.slice(0, 8)}</Text>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <Text style={styles.statusText}>{item.status.toUpperCase()}</Text>
        </View>
      </View>
      <Text style={styles.detail}>Farmer: {item.farmer_name || item.farmer_id}</Text>
      <Text style={styles.detail}>Claimed: {item.claimed_quantity_bags} bags</Text>
      <Text style={styles.detail}>Actual: {item.actual_quantity_bags} bags</Text>
      <Text style={styles.detail}>Notes: {item.quality_notes || 'N/A'}</Text>
      {item.image_urls && item.image_urls.length > 0 && (
        <ScrollView horizontal style={styles.imageList}>
          {item.image_urls.map((url, idx) => (
            <Image key={idx} source={{ uri: url }} style={styles.image} />
          ))}
        </ScrollView>
      )}
      <Text style={styles.date}>{new Date(item.created_at).toLocaleString()}</Text>
    </View>
  );

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" /></View>;

  return (
    <FlatList
      data={verifications}
      keyExtractor={(item) => item.id}
      renderItem={renderItem}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      ListEmptyComponent={<Text style={styles.empty}>No verifications found</Text>}
      contentContainerStyle={verifications.length === 0 ? styles.center : styles.list}
    />
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  list: { padding: 16 },
  card: { backgroundColor: '#fff', borderRadius: 8, padding: 16, marginBottom: 12, elevation: 2 },
  header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  id: { fontSize: 14, fontWeight: 'bold', color: '#333' },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
  statusText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
  detail: { fontSize: 14, color: '#555', marginBottom: 4 },
  imageList: { flexDirection: 'row', marginTop: 8, maxHeight: 100 },
  image: { width: 80, height: 80, marginRight: 8, borderRadius: 8 },
  date: { fontSize: 12, color: '#999', marginTop: 8 },
  empty: { textAlign: 'center', marginTop: 50, fontSize: 16, color: '#999' },
});
