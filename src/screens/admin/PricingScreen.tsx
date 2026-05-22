import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import api from '../../api/client';

export default function PricingScreen() {
  const [region, setRegion] = useState('Kiambu');
  const [crop, setCrop] = useState('potatoes');
  const [baseMarketPrice, setBaseMarketPrice] = useState('');
  const [platformFee, setPlatformFee] = useState('');
  const [transportFee, setTransportFee] = useState('');
  const [buyerDiscount, setBuyerDiscount] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  const fetchPricing = async () => {
    setFetching(true);
    try {
      const response = await api.get(`/pricing/?region=${region}&crop=${crop}`);
      if (response.data) {
        setBaseMarketPrice((response.data.base_market_price_cents / 100).toString());
        setPlatformFee((response.data.platform_fee_cents / 100).toString());
        setTransportFee((response.data.transport_fee_cents / 100).toString());
        setBuyerDiscount((response.data.buyer_discount_cents / 100).toString());
      }
    } catch (error) {
      console.error('Failed to fetch pricing', error);
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => { fetchPricing(); }, [region, crop]);

  const updatePricing = async () => {
    const payload = {
      region,
      crop,
      base_market_price_cents: Math.round(parseFloat(baseMarketPrice) * 100),
      platform_fee_cents: Math.round(parseFloat(platformFee) * 100),
      transport_fee_cents: Math.round(parseFloat(transportFee) * 100),
      buyer_discount_cents: Math.round(parseFloat(buyerDiscount) * 100),
    };
    if (Object.values(payload).some(v => typeof v !== 'number' || isNaN(v))) {
      Alert.alert('Error', 'All fields must be valid numbers');
      return;
    }
    setLoading(true);
    try {
      await api.post('/pricing/admin', payload);
      Alert.alert('Success', 'Pricing updated');
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.detail || 'Update failed');
    } finally { setLoading(false); }
  };

  if (fetching) return <View style={styles.center}><ActivityIndicator size="large" /></View>;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Pricing Configuration</Text>
      <TextInput style={styles.input} placeholder="Region" value={region} onChangeText={setRegion} />
      <TextInput style={styles.input} placeholder="Crop" value={crop} onChangeText={setCrop} />
      <TextInput style={styles.input} placeholder="Base Market Price (KES)" value={baseMarketPrice} onChangeText={setBaseMarketPrice} keyboardType="numeric" />
      <TextInput style={styles.input} placeholder="Platform Fee (KES)" value={platformFee} onChangeText={setPlatformFee} keyboardType="numeric" />
      <TextInput style={styles.input} placeholder="Transport Fee (KES)" value={transportFee} onChangeText={setTransportFee} keyboardType="numeric" />
      <TextInput style={styles.input} placeholder="Buyer Discount (KES)" value={buyerDiscount} onChangeText={setBuyerDiscount} keyboardType="numeric" />
      <TouchableOpacity style={styles.button} onPress={updatePricing} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Update Pricing</Text>}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  container: { flex: 1, padding: 20, backgroundColor: '#fff' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12, marginBottom: 16, fontSize: 16 },
  button: { backgroundColor: '#2e7d32', padding: 14, borderRadius: 8, alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
