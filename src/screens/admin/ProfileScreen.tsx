import React from 'react';
import { View, Text, Button, StyleSheet } from 'react-native';
import { useAuth } from '../../contexts/AuthContext';

export default function AdminProfileScreen() {
  const { user, signOut } = useAuth();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Admin Profile</Text>
      <View style={styles.card}>
        <Text style={styles.label}>Name: {user?.full_name}</Text>
        <Text style={styles.label}>Email: {user?.email}</Text>
        <Text style={styles.label}>Phone: {user?.phone}</Text>
        <Text style={styles.label}>Role: {user?.role}</Text>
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
});
