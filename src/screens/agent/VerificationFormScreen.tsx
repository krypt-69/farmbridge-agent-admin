import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  ScrollView,
  Image,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import * as Location from 'expo-location';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import api from '../../api/client';
import { BACKEND_URL } from '@env';

// Helper to get the base origin (without /api/v1)
const getBaseOrigin = () => {
  const url = BACKEND_URL;
  // Remove trailing /api/v1 if present
  if (url.endsWith('/api/v1')) {
    return url.slice(0, -7);
  }
  return url;
};

export default function VerificationFormScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const { shipmentId, harvestId } = route.params as { shipmentId: string; harvestId?: string };

  const [harvests, setHarvests] = useState<any[]>([]);
  const [selectedHarvestId, setSelectedHarvestId] = useState(harvestId || '');
  const [claimedQuantity, setClaimedQuantity] = useState('');
  const [actualQuantity, setActualQuantity] = useState('');
  const [qualityNotes, setQualityNotes] = useState('');
  const [status, setStatus] = useState('adjusted');
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [photos, setPhotos] = useState<string[]>([]); // stores absolute URLs after upload
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    (async () => {
      const { status: locStatus } = await Location.requestForegroundPermissionsAsync();
      if (locStatus === 'granted') {
        const loc = await Location.getCurrentPositionAsync({});
        setLocation(loc);
      } else {
        Alert.alert('Permission Denied', 'GPS needed for verification');
      }
      const { status: camStatus } = await ImagePicker.requestCameraPermissionsAsync();
      if (camStatus !== 'granted') {
        Alert.alert('Permission Denied', 'Camera needed for verification photos');
      }
    })();
    fetchHarvests();
  }, []);

  const fetchHarvests = async () => {
    try {
      const response = await api.get(`/shipments/${shipmentId}/harvests`);
      setHarvests(response.data);
    } catch (error) {
      console.error('Failed to fetch harvests', error);
    }
  };

  const compressImage = async (uri: string) => {
    const result = await ImageManipulator.manipulateAsync(
      uri,
      [{ resize: { width: 1920, height: 1080 } }],
      { compress: 0.8, format: ImageManipulator.SaveFormat.JPEG }
    );
    return result.uri;
  };

  const takePhoto = async () => {
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0].uri) {
      setUploading(true);
      try {
        const compressedUri = await compressImage(result.assets[0].uri);
        const formData = new FormData();
        const filename = `photo_${Date.now()}.jpg`;
        formData.append('files', {
          uri: compressedUri,
          name: filename,
          type: 'image/jpeg',
        } as any);
        const uploadResponse = await api.post('/upload/verification-images', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        // uploadResponse.data is an array of relative paths like ["/uploads/verifications/uuid.jpg"]
        const absoluteUrls = uploadResponse.data.map((path: string) => {
          // Use the base origin (without /api/v1) + path
          return `${getBaseOrigin()}${path}`;
        });
        setPhotos([...photos, ...absoluteUrls]);
        Alert.alert('Success', 'Photo uploaded');
      } catch (error: any) {
        console.error('Upload error:', error);
        Alert.alert('Upload Failed', error.response?.data?.detail || error.message || 'Unknown error');
      } finally {
        setUploading(false);
      }
    }
  };

  const generateUUID = () => {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  };

  const submitVerification = async () => {
    if (!selectedHarvestId) {
      Alert.alert('Error', 'Please select a harvest');
      return;
    }
    if (!actualQuantity || parseInt(actualQuantity) <= 0) {
      Alert.alert('Error', 'Actual quantity must be positive');
      return;
    }
    if (photos.length === 0) {
      Alert.alert('Error', 'Please take at least one photo');
      return;
    }
    if (!location) {
      Alert.alert('Error', 'GPS location not available');
      return;
    }

    const selectedHarvest = harvests.find(h => h.id === selectedHarvestId);
    if (!selectedHarvest) {
      Alert.alert('Error', 'Selected harvest not found');
      return;
    }

    setSubmitting(true);
    const operationId = generateUUID();
    const payload = {
      shipment_id: shipmentId,
      farmer_id: selectedHarvest.farmer_id,
      operation_id: operationId,
      claimed_quantity_bags: parseInt(claimedQuantity || actualQuantity),
      actual_quantity_bags: parseInt(actualQuantity),
      status: status,
      quality_notes: qualityNotes,
      image_urls: photos, // already absolute URLs
      gps_latitude: location.coords.latitude,
      gps_longitude: location.coords.longitude,
      harvest_id: selectedHarvestId,
    };

    console.log('Submitting verification payload:', JSON.stringify(payload, null, 2));

    try {
      const response = await api.post('/verifications/submit', payload);
      console.log('Submission success:', response.data);
      Alert.alert('Success', 'Verification submitted');
      navigation.goBack();
    } catch (error: any) {
      console.error('Submission error:', error);
      if (error.response) {
        console.error('Response data:', error.response.data);
        console.error('Response status:', error.response.status);
        Alert.alert('Error', `Server error: ${JSON.stringify(error.response.data)}`);
      } else {
        Alert.alert('Error', error.message || 'Failed to submit');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Verification Report</Text>
      <Text style={styles.label}>Select Harvest</Text>
      {harvests.map((h) => (
        <TouchableOpacity
          key={h.id}
          style={[styles.harvestOption, selectedHarvestId === h.id && styles.harvestSelected]}
          onPress={() => setSelectedHarvestId(h.id)}
        >
          <Text>{h.farmer_name} - {h.quantity_bags} bags</Text>
        </TouchableOpacity>
      ))}
      <TextInput
        style={styles.input}
        placeholder="Claimed quantity (bags) – optional"
        value={claimedQuantity}
        onChangeText={setClaimedQuantity}
        keyboardType="numeric"
      />
      <TextInput
        style={styles.input}
        placeholder="Actual quantity (bags) *"
        value={actualQuantity}
        onChangeText={setActualQuantity}
        keyboardType="numeric"
      />
      <TextInput
        style={styles.input}
        placeholder="Quality notes"
        value={qualityNotes}
        onChangeText={setQualityNotes}
        multiline
      />
      <View style={styles.photoSection}>
        <Text style={styles.label}>Photos ({photos.length})</Text>
        <TouchableOpacity style={styles.cameraButton} onPress={takePhoto} disabled={uploading}>
          <Text style={styles.buttonText}>{uploading ? 'Uploading...' : 'Take Photo'}</Text>
        </TouchableOpacity>
        <ScrollView horizontal style={styles.photoList}>
          {photos.map((url, idx) => (
            <Image key={idx} source={{ uri: url }} style={styles.photo} />
          ))}
        </ScrollView>
      </View>
      <Text style={styles.label}>GPS: {location ? `${location.coords.latitude.toFixed(6)}, ${location.coords.longitude.toFixed(6)}` : 'Acquiring...'}</Text>
      <TouchableOpacity style={styles.submitButton} onPress={submitVerification} disabled={submitting}>
        {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Submit Verification</Text>}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#fff' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  label: { fontSize: 16, fontWeight: '600', marginTop: 16, marginBottom: 8 },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    fontSize: 16,
  },
  harvestOption: { padding: 12, borderWidth: 1, borderColor: '#ccc', borderRadius: 8, marginBottom: 8 },
  harvestSelected: { backgroundColor: '#e8f5e9', borderColor: '#2e7d32' },
  photoSection: { marginVertical: 16 },
  cameraButton: { backgroundColor: '#2196f3', padding: 12, borderRadius: 8, alignItems: 'center', marginBottom: 12 },
  photoList: { flexDirection: 'row', marginTop: 8 },
  photo: { width: 80, height: 80, marginRight: 8, borderRadius: 8 },
  submitButton: { backgroundColor: '#2e7d32', padding: 14, borderRadius: 8, alignItems: 'center', marginTop: 20 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
