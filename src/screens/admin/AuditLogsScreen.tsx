import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator, RefreshControl } from 'react-native';
import api from '../../api/client';

type Log = { 
  id?: string; 
  user_id?: string; 
  action?: string; 
  details?: any; 
  created_at?: string;
};

export default function AuditLogsScreen() {
  const [logs, setLogs] = useState<Log[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchLogs = async () => {
    try {
      const response = await api.get('/admin/audit');
      // Ensure response.data is an array
      setLogs(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error('Failed to fetch audit logs', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { fetchLogs(); }, []);

  const onRefresh = () => { setRefreshing(true); fetchLogs(); };

  const renderLog = ({ item }: { item: Log }) => (
    <View style={styles.card}>
      <Text style={styles.id}>Log #{item.id ? item.id.slice(0,8) : 'unknown'}</Text>
      <Text>User: {item.user_id ? item.user_id.slice(0,8) : 'unknown'}</Text>
      <Text>Action: {item.action || 'unknown'}</Text>
      <Text>Details: {item.details ? JSON.stringify(item.details) : 'none'}</Text>
      <Text>Time: {item.created_at ? new Date(item.created_at).toLocaleString() : 'unknown'}</Text>
    </View>
  );

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" /></View>;

  return (
    <FlatList
      data={logs}
      keyExtractor={(item, index) => item.id || index.toString()}
      renderItem={renderLog}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      ListEmptyComponent={<Text style={styles.empty}>No logs</Text>}
      contentContainerStyle={logs.length === 0 ? styles.center : styles.list}
    />
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  list: { padding: 16 },
  card: { backgroundColor: '#fff', borderRadius: 8, padding: 16, marginBottom: 12, elevation: 2 },
  id: { fontSize: 16, fontWeight: 'bold', marginBottom: 8 },
  empty: { textAlign: 'center', marginTop: 50, fontSize: 16, color: '#999' },
});
