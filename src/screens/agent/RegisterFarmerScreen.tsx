import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import * as Location from 'expo-location';
import api from '../../api/client';

export default function RegisterFarmerScreen() {
  const [phone, setPhone] = useState('');
  const [fullName, setFullName] = useState('');
  const [region, setRegion] = useState('');
  const [crop, setCrop] = useState('potatoes');
  const [quantityBags, setQuantityBags] = useState('');
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [locationLoading, setLocationLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const loc = await Location.getCurrentPositionAsync({});
        setLocation(loc);
      }
    })();
  }, []);

  const refreshLocation = async () => {
    setLocationLoading(true);
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status === 'granted') {
      const loc = await Location.getCurrentPositionAsync({});
      setLocation(loc);
    } else {
      Alert.alert('Permission Denied', 'Cannot get location');
    }
    setLocationLoading(false);
  };

  const handleSubmit = async () => {
    if (!phone || !fullName || !region || !quantityBags) {
      Alert.alert('Error', 'Please fill all required fields');
      return;
    }
    const qty = parseInt(quantityBags);
    if (isNaN(qty) || qty <= 0) {
      Alert.alert('Error', 'Quantity must be a positive number');
      return;
    }
    if (!location) {
      Alert.alert('Error', 'GPS location not available');
      return;
    }
    setSubmitting(true);
    try {
      const response = await api.post('/agents/create-farmer', {
        phone,
        full_name: fullName,
        region,
        crop,
        quantity_bags: qty,
        gps_latitude: location.coords.latitude,
        gps_longitude: location.coords.longitude,
      });
      Alert.alert('Success', `Farmer created with ID: ${response.data.farmer_id}`);
      setPhone('');
      setFullName('');
      setRegion('');
      setQuantityBags('');
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.detail || 'Failed to create farmer');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Register New Farmer</Text>
      <TextInput style={styles.input} placeholder="Phone (e.g., +2547...)" value={phone} onChangeText={setPhone} />
      <TextInput style={styles.input} placeholder="Full Name" value={fullName} onChangeText={setFullName} />
      <TextInput style={styles.input} placeholder="Region (e.g., Kiambu)" value={region} onChangeText={setRegion} />
      <TextInput style={styles.input} placeholder="Crop" value={crop} onChangeText={setCrop} />
      <TextInput style={styles.input} placeholder="Quantity (bags)" value={quantityBags} onChangeText={setQuantityBags} keyboardType="numeric" />
      <View style={styles.locationRow}>
        <Text style={styles.locationText}>GPS: {location ? `${location.coords.latitude.toFixed(6)}, ${location.coords.longitude.toFixed(6)}` : 'Acquiring...'}</Text>
        <TouchableOpacity onPress={refreshLocation} style={styles.refreshButton} disabled={locationLoading}>
          <Text style={styles.refreshText}>{locationLoading ? '...' : 'Refresh'}</Text>
        </TouchableOpacity>
      </View>
      <TouchableOpacity style={styles.button} onPress={handleSubmit} disabled={submitting}>
        {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Register Farmer</Text>}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#fff' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12, marginBottom: 16, fontSize: 16 },
  locationRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  locationText: { fontSize: 14, color: '#555', flex: 1 },
  refreshButton: { backgroundColor: '#2196f3', padding: 8, borderRadius: 4 },
  refreshText: { color: '#fff', fontSize: 12 },
  button: { backgroundColor: '#2e7d32', padding: 14, borderRadius: 8, alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
