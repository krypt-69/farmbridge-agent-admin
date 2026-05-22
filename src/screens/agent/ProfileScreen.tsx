import React, { useState, useEffect } from 'react';
import { View, Text, Button, StyleSheet, ActivityIndicator } from 'react-native';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../api/client';

export default function AgentProfileScreen() {
  const { user, signOut } = useAuth();
  const [rating, setRating] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRating();
  }, []);

  const fetchRating = async () => {
    try {
      const res = await api.get('/ratings/me');
      if (res.data && res.data.overall_score) setRating(res.data);
    } catch (error) { console.error(error); }
    finally { setLoading(false); }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Agent Profile</Text>
      <View style={styles.card}>
        <Text style={styles.label}>Name: {user?.full_name}</Text>
        <Text style={styles.label}>Email: {user?.email}</Text>
        <Text style={styles.label}>Phone: {user?.phone}</Text>
      </View>
      <View style={styles.card}>
        <Text style={styles.label}>Trust Rating</Text>
        {loading ? <ActivityIndicator size="small" /> : rating ?
          <Text style={styles.rating}>{rating.overall_score.toFixed(1)} / 5.0</Text> :
          <Text>No rating yet</Text>}
      </View>
      <Button title="Logout" onPress={signOut} color="#f44336" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#fff' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  card: { backgroundColor: '#f5f5f5', borderRadius: 8, padding: 16, marginBottom: 20 },
  label: { fontSize: 16, marginBottom: 8 },
  rating: { fontSize: 28, fontWeight: 'bold', color: '#2e7d32', textAlign: 'center' },
});
