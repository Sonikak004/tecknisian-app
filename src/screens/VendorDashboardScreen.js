import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, SafeAreaView, Switch, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { supabase } from '../../utils/supabase';

// Haversine formula to calculate distance between two coordinates in kilometers
function getDistanceFromLatLonInKm(lat1, lon1, lat2, lon2) {
  const R = 6371; // Radius of the earth in km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) * 
    Math.sin(dLon / 2) * Math.sin(dLon / 2); 
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)); 
  return R * c; 
}

export default function VendorDashboardScreen() {
  const [isOnline, setIsOnline] = useState(false);
  const [location, setLocation] = useState(null);
  const [user, setUser] = useState(null);
  const [activeOrder, setActiveOrder] = useState(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
    
    // Subscribe to new orders in real-time
    const orderSubscription = supabase
      .channel('public:orders')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'orders' }, payload => {
        handleIncomingOrder(payload.new);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(orderSubscription);
    };
  }, [location, isOnline, user]);

  async function handleIncomingOrder(order) {
    if (!isOnline || !location || !user) return; // Ignore if offline

    // Check if order is within 2 km
    const distance = getDistanceFromLatLonInKm(location.latitude, location.longitude, order.latitude, order.longitude);
    
    if (distance <= 2.0) {
      Alert.alert(
        "🚨 NEW JOB REQUEST 🚨",
        `A customer is ${distance.toFixed(1)} km away requesting service! Accept?`,
        [
          { text: "Reject", style: "cancel" },
          { text: "ACCEPT", onPress: () => acceptOrder(order.id) }
        ]
      );
    }
  }

  async function acceptOrder(orderId) {
    const { error } = await supabase
      .from('orders')
      .update({ status: 'accepted', assigned_vendor: user.id })
      .eq('id', orderId);

    if (error) {
      Alert.alert('Error', 'Someone else might have accepted it first!');
    } else {
      Alert.alert('Success!', 'You got the job!');
      setActiveOrder(orderId);
    }
  }

  const toggleOnlineStatus = async () => {
    const newStatus = !isOnline;
    
    if (newStatus) {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'We need your location to send you jobs.');
        return;
      }
      let loc = await Location.getCurrentPositionAsync({});
      setLocation(loc.coords);

      // Update database profile to online
      if (user) {
        await supabase.from('vendor_profiles').upsert({
          vendor_id: user.id,
          is_online: true,
          latitude: loc.coords.latitude,
          longitude: loc.coords.longitude
        });
      }
    } else {
      // Go offline
      if (user) {
        await supabase.from('vendor_profiles').upsert({
          vendor_id: user.id,
          is_online: false
        });
      }
    }
    
    setIsOnline(newStatus);
  };

  async function handleLogout() {
    await supabase.auth.signOut();
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Vendor Dashboard</Text>
          <Text style={styles.locationTitle}>
            {isOnline ? "Looking for jobs..." : "You are Offline"}
          </Text>
        </View>
        <TouchableOpacity style={styles.profileBtn} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={32} color="#000" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        
        {/* Status Toggle */}
        <View style={styles.statusCard}>
          <View style={styles.statusTextContainer}>
            <Text style={styles.statusTitle}>Current Status</Text>
            <Text style={[styles.statusSub, { color: isOnline ? '#28a745' : '#888' }]}>
              {isOnline ? "Online & Ready" : "Offline"}
            </Text>
          </View>
          <Switch 
            value={isOnline}
            onValueChange={toggleOnlineStatus}
            trackColor={{ false: "#EAEAEA", true: "#000" }}
            thumbColor={"#fff"}
          />
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Ionicons name="cash-outline" size={24} color="#000" />
            <Text style={styles.statAmount}>$0</Text>
            <Text style={styles.statLabel}>Today</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name="checkmark-done-circle-outline" size={24} color="#000" />
            <Text style={styles.statAmount}>0</Text>
            <Text style={styles.statLabel}>Jobs</Text>
          </View>
        </View>

        {/* Active Jobs */}
        <Text style={styles.sectionTitle}>Incoming / Active Jobs</Text>
        
        {activeOrder ? (
          <View style={styles.emptyState}>
            <Ionicons name="build" size={40} color="#000" />
            <Text style={[styles.emptyText, { color: '#000', fontWeight: 'bold' }]}>You have an active job!</Text>
            <Text style={styles.emptySub}>Order ID: {activeOrder}</Text>
          </View>
        ) : isOnline ? (
          <View style={styles.emptyState}>
            <ActivityIndicator color="#000" size="large" />
            <Text style={styles.emptyText}>Waiting for nearby requests...</Text>
            <Text style={styles.emptySub}>Keep this app open</Text>
          </View>
        ) : (
          <View style={styles.emptyState}>
            <Ionicons name="moon-outline" size={40} color="#ccc" />
            <Text style={styles.emptyText}>You're offline</Text>
            <Text style={styles.emptySub}>Go online to start receiving orders</Text>
          </View>
        )}

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#fff' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 20, paddingBottom: 10 },
  greeting: { fontSize: 14, color: '#666' },
  locationTitle: { fontSize: 18, fontWeight: 'bold', color: '#000', marginTop: 2 },
  profileBtn: { padding: 4 },
  container: { flex: 1, paddingHorizontal: 20 },
  statusCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F9F9F9', borderRadius: 16, padding: 20, marginTop: 16, justifyContent: 'space-between' },
  statusTextContainer: { flex: 1 },
  statusTitle: { fontSize: 18, fontWeight: 'bold', color: '#000' },
  statusSub: { fontSize: 14, marginTop: 4, fontWeight: '600' },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 16 },
  statCard: { width: '48%', backgroundColor: '#F9F9F9', borderRadius: 16, padding: 20, alignItems: 'center' },
  statAmount: { fontSize: 24, fontWeight: 'bold', color: '#000', marginTop: 8 },
  statLabel: { fontSize: 14, color: '#666', marginTop: 4 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#000', marginTop: 32, marginBottom: 16 },
  emptyState: { padding: 40, backgroundColor: '#F9F9F9', borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  emptyText: { marginTop: 16, fontSize: 16, color: '#666', textAlign: 'center' },
  emptySub: { marginTop: 8, fontSize: 14, color: '#999', textAlign: 'center' },
});
