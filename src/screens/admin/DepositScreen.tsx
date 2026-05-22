import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import api from '../../api/client';

export default function DepositScreen() {
  const [userId, setUserId] = useState('');
  const [amountCents, setAmountCents] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  const handleDeposit = async () => {
    if (!userId || !amountCents) {
      Alert.alert('Error', 'User ID and amount required');
      return;
    }
    const amount = parseInt(amountCents);
    if (isNaN(amount) || amount <= 0) {
      Alert.alert('Error', 'Amount must be positive integer (cents)');
      return;
    }
    setLoading(true);
    try {
      await api.post(`/wallet/admin/deposit?user_id=${userId}&amount_cents=${amount}&description=${encodeURIComponent(description || 'Admin deposit')}`);
      Alert.alert('Success', `Deposited ${amount/100} KES to user ${userId}`);
      setUserId('');
      setAmountCents('');
      setDescription('');
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.detail || 'Deposit failed');
    } finally { setLoading(false); }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Admin Deposit</Text>
      <TextInput style={styles.input} placeholder="User ID (UUID)" value={userId} onChangeText={setUserId} />
      <TextInput style={styles.input} placeholder="Amount (cents)" value={amountCents} onChangeText={setAmountCents} keyboardType="numeric" />
      <TextInput style={styles.input} placeholder="Description (optional)" value={description} onChangeText={setDescription} />
      <TouchableOpacity style={styles.button} onPress={handleDeposit} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Deposit</Text>}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#fff' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12, marginBottom: 16, fontSize: 16 },
  button: { backgroundColor: '#2e7d32', padding: 14, borderRadius: 8, alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
