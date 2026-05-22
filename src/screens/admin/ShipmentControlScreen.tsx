import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator, RefreshControl, TouchableOpacity, Alert, TextInput, Modal } from 'react-native';
import api from '../../api/client';

type Shipment = {
  id: string;
  status: string;
  region: string;
  crop: string;
  target_quantity_bags: number;
  created_at: string;
};

const ACTIONS = ['lock', 'start_verification', 'start_loading', 'depart', 'arrive_urban', 'deliver', 'fail'];

export default function ShipmentControlScreen() {
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedShipment, setSelectedShipment] = useState<Shipment | null>(null);
  const [actionModal, setActionModal] = useState(false);
  const [overrideStatus, setOverrideStatus] = useState('');
  const [overrideModal, setOverrideModal] = useState(false);
  const [failureCategory, setFailureCategory] = useState('');

  const fetchShipments = async () => {
    try {
      const response = await api.get('/shipments/');
      setShipments(response.data);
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

  const triggerAction = async (action: string) => {
    if (!selectedShipment) return;
    try {
      await api.post(`/shipments/${selectedShipment.id}/state?action=${action}${failureCategory ? `&failure_category=${failureCategory}` : ''}`);
      Alert.alert('Success', `${action} triggered`);
      setActionModal(false);
      setFailureCategory('');
      fetchShipments();
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.detail || 'Action failed');
    }
  };

  const triggerOverride = async () => {
    if (!selectedShipment || !overrideStatus) return;
    try {
      await api.post(`/shipments/${selectedShipment.id}/state?action=${overrideStatus}&override=true`);
      Alert.alert('Success', `Override to ${overrideStatus} completed`);
      setOverrideModal(false);
      setOverrideStatus('');
      fetchShipments();
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.detail || 'Override failed');
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      matching: '#ff9800', locked: '#2196f3', verifying: '#9c27b0', loading: '#ff5722',
      in_transit: '#3f51b5', arrived_urban: '#009688', delivered: '#4caf50', failed: '#f44336',
    };
    return colors[status] || '#9e9e9e';
  };

  const renderShipment = ({ item }: { item: Shipment }) => (
    <TouchableOpacity style={styles.card} onPress={() => {
      setSelectedShipment(item);
      setActionModal(true);
    }}>
      <View style={styles.header}>
        <Text style={styles.id}>#{item.id.slice(0, 8)}</Text>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <Text style={styles.statusText}>{item.status}</Text>
        </View>
      </View>
      <Text>{item.region} - {item.crop}</Text>
      <Text>Target: {item.target_quantity_bags} bags</Text>
      <Text>Created: {new Date(item.created_at).toLocaleDateString()}</Text>
    </TouchableOpacity>
  );

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" /></View>;

  return (
    <>
      <FlatList
        data={shipments}
        keyExtractor={(item) => item.id}
        renderItem={renderShipment}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        contentContainerStyle={styles.list}
      />
      <Modal visible={actionModal} animationType="slide" transparent>
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Shipment {selectedShipment?.id.slice(0, 8)}</Text>
            <Text>Current status: {selectedShipment?.status}</Text>
            <Text style={styles.sectionTitle}>State transitions:</Text>
            {ACTIONS.map(action => (
              <TouchableOpacity key={action} style={styles.actionButton} onPress={() => triggerAction(action)}>
                <Text style={styles.buttonText}>{action}</Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={styles.overrideButton} onPress={() => { setActionModal(false); setOverrideModal(true); }}>
              <Text style={styles.buttonText}>Override (set any status)</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.closeButton} onPress={() => setActionModal(false)}>
              <Text>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
      <Modal visible={overrideModal} animationType="slide" transparent>
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Override Status</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter status (matching, locked, verifying, loading, in_transit, arrived_urban, delivered, failed)"
              value={overrideStatus}
              onChangeText={setOverrideStatus}
            />
            <TouchableOpacity style={styles.actionButton} onPress={triggerOverride}>
              <Text style={styles.buttonText}>Apply Override</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.closeButton} onPress={() => setOverrideModal(false)}>
              <Text>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  list: { padding: 16 },
  card: { backgroundColor: '#fff', borderRadius: 8, padding: 16, marginBottom: 12, elevation: 2 },
  header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  id: { fontSize: 14, fontWeight: 'bold' },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
  statusText: { color: '#fff', fontSize: 12 },
  modalContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.5)' },
  modalContent: { backgroundColor: '#fff', borderRadius: 8, padding: 20, width: '80%' },
  modalTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 12 },
  sectionTitle: { fontSize: 16, fontWeight: '600', marginTop: 12, marginBottom: 8 },
  actionButton: { backgroundColor: '#2196f3', padding: 10, borderRadius: 4, marginBottom: 8, alignItems: 'center' },
  overrideButton: { backgroundColor: '#ff9800', padding: 10, borderRadius: 4, marginBottom: 8, alignItems: 'center' },
  closeButton: { marginTop: 12, alignItems: 'center' },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 10, marginBottom: 16 },
  buttonText: { color: '#fff', fontWeight: '600' },
});
