import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator, RefreshControl, TouchableOpacity, Alert, TextInput } from 'react-native';
import api from '../../api/client';

type Order = { id: string; quantity_bags: number; delivery_location: string; status: string };
type Harvest = { id: string; quantity_bags: number; region: string; status: string; farmer_name: string };

export default function ManualShipmentScreen() {
  const [pendingOrders, setPendingOrders] = useState<Order[]>([]);
  const [pendingHarvests, setPendingHarvests] = useState<Harvest[]>([]);
  const [selectedOrderIds, setSelectedOrderIds] = useState<string[]>([]);
  const [selectedHarvestIds, setSelectedHarvestIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [region, setRegion] = useState('');
  const [crop, setCrop] = useState('potatoes');
  const [targetQuantity, setTargetQuantity] = useState('');
  const [creating, setCreating] = useState(false);

  const fetchData = async () => {
    try {
      const [ordersRes, harvestsRes] = await Promise.all([
        api.get('/admin/pending-orders'),
        api.get('/admin/pending-harvests'),
      ]);
      setPendingOrders(ordersRes.data);
      setPendingHarvests(harvestsRes.data);
    } catch (error) {
      console.error('Failed to fetch', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const onRefresh = () => { setRefreshing(true); fetchData(); };

  const toggleOrder = (id: string) => {
    setSelectedOrderIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };
  const toggleHarvest = (id: string) => {
    setSelectedHarvestIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const createShipment = async () => {
    if (!region) { Alert.alert('Error', 'Region required'); return; }
    if (selectedOrderIds.length === 0 && selectedHarvestIds.length === 0) {
      Alert.alert('Error', 'Select at least one order or harvest');
      return;
    }
    setCreating(true);
    try {
      await api.post('/admin/shipments', {
        region,
        crop,
        target_quantity_bags: targetQuantity ? parseInt(targetQuantity) : undefined,
        order_ids: selectedOrderIds,
        harvest_ids: selectedHarvestIds,
      });
      Alert.alert('Success', 'Shipment created');
      setSelectedOrderIds([]);
      setSelectedHarvestIds([]);
      setRegion('');
      setTargetQuantity('');
      fetchData();
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.detail || 'Creation failed');
    } finally { setCreating(false); }
  };

  const renderOrder = ({ item }: { item: Order }) => (
    <TouchableOpacity style={[styles.item, selectedOrderIds.includes(item.id) && styles.selected]} onPress={() => toggleOrder(item.id)}>
      <Text>Order #{item.id.slice(0,8)} - {item.quantity_bags} bags to {item.delivery_location}</Text>
    </TouchableOpacity>
  );

  const renderHarvest = ({ item }: { item: Harvest }) => (
    <TouchableOpacity style={[styles.item, selectedHarvestIds.includes(item.id) && styles.selected]} onPress={() => toggleHarvest(item.id)}>
      <Text>Harvest #{item.id.slice(0,8)} - {item.farmer_name} - {item.quantity_bags} bags in {item.region}</Text>
    </TouchableOpacity>
  );

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" /></View>;

  return (
    <FlatList
      data={[{ key: 'form' }]}
      renderItem={() => (
        <View style={styles.container}>
          <Text style={styles.title}>Manual Shipment Assembly</Text>
          <TextInput style={styles.input} placeholder="Region (e.g., Kiambu)" value={region} onChangeText={setRegion} />
          <TextInput style={styles.input} placeholder="Crop" value={crop} onChangeText={setCrop} />
          <TextInput style={styles.input} placeholder="Target quantity (bags, optional)" value={targetQuantity} onChangeText={setTargetQuantity} keyboardType="numeric" />
          <Text style={styles.sectionTitle}>Select Orders to include</Text>
          <FlatList data={pendingOrders} renderItem={renderOrder} keyExtractor={item => item.id} />
          <Text style={styles.sectionTitle}>Select Harvests to include</Text>
          <FlatList data={pendingHarvests} renderItem={renderHarvest} keyExtractor={item => item.id} />
          <TouchableOpacity style={styles.createButton} onPress={createShipment} disabled={creating}>
            <Text style={styles.buttonText}>{creating ? 'Creating...' : 'Create Shipment'}</Text>
          </TouchableOpacity>
        </View>
      )}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    />
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  container: { padding: 16 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 16 },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12, marginBottom: 16 },
  sectionTitle: { fontSize: 18, fontWeight: '600', marginVertical: 12 },
  item: { padding: 12, borderWidth: 1, borderColor: '#ddd', borderRadius: 8, marginBottom: 8 },
  selected: { backgroundColor: '#c8e6c9', borderColor: '#2e7d32' },
  createButton: { backgroundColor: '#2e7d32', padding: 14, borderRadius: 8, alignItems: 'center', marginTop: 20 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
