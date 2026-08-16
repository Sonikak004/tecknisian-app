import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, SafeAreaView, Alert, ActivityIndicator } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { supabase } from '../../utils/supabase';

const CATEGORIES = [
  { id: '1', name: 'AC Repair', icon: 'air-conditioner' },
  { id: '2', name: 'Cleaning', icon: 'broom' },
  { id: '3', name: 'Plumbing', icon: 'pipe-wrench' },
  { id: '4', name: 'Electrician', icon: 'lightning-bolt' },
];

export default function CustomerHomeScreen() {
  const [location, setLocation] = useState(null);
  const [loadingService, setLoadingService] = useState(null);
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Get user and request location permissions
    supabase.auth.getUser().then(({ data }) => setUser(data.user));

    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission to access location was denied');
        return;
      }
      let loc = await Location.getCurrentPositionAsync({});
      setLocation(loc.coords);
    })();
  }, []);

  async function handleLogout() {
    await supabase.auth.signOut();
  }

  async function bookService(serviceId, serviceName) {
    if (!location) {
      Alert.alert('Hold on!', 'We are still finding your location...');
      return;
    }
    
    setLoadingService(serviceId);

    try {
      const { error } = await supabase
        .from('orders')
        .insert([{
          customer_id: user.id,
          service_id: serviceId,
          latitude: location.latitude,
          longitude: location.longitude,
          status: 'pending'
        }]);

      if (error) throw error;
      
      Alert.alert('Order Placed! 🚀', `Searching for top-rated ${serviceName} vendors within 2km...`);
    } catch (error) {
      Alert.alert('Error', error.message);
    } finally {
      setLoadingService(null);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hello, Customer</Text>
          <Text style={styles.locationTitle}>
            <Ionicons name="location" size={16} color="#000" /> {location ? "Current Location" : "Locating..."}
          </Text>
        </View>
        <TouchableOpacity style={styles.profileBtn} onPress={handleLogout}>
          <Ionicons name="person-circle" size={40} color="#EAEAEA" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        
        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#888" style={styles.searchIcon} />
          <TextInput 
            style={styles.searchInput}
            placeholder="Search for a service (e.g. AC Repair)"
            placeholderTextColor="#888"
          />
        </View>

        {/* Banner */}
        <View style={styles.banner}>
          <View style={styles.bannerTextContainer}>
            <Text style={styles.bannerTitle}>Up to 50% Off</Text>
            <Text style={styles.bannerSub}>On your first cleaning service</Text>
          </View>
        </View>

        {/* Categories */}
        <Text style={styles.sectionTitle}>What do you need help with?</Text>
        <View style={styles.categoriesContainer}>
          {CATEGORIES.map((cat) => (
            <TouchableOpacity 
              key={cat.id} 
              style={styles.categoryCard} 
              onPress={() => bookService(cat.id, cat.name)}
              disabled={loadingService !== null}
            >
              <View style={styles.iconContainer}>
                {loadingService === cat.id ? (
                  <ActivityIndicator color="#000" />
                ) : (
                  <MaterialCommunityIcons name={cat.icon} size={28} color="#000" />
                )}
              </View>
              <Text style={styles.categoryName}>{cat.name}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Nearby Map Placeholder */}
        <Text style={styles.sectionTitle}>Available nearby (1-2 km)</Text>
        <View style={styles.mapPlaceholder}>
          <Ionicons name="map-outline" size={40} color="#ccc" />
          <Text style={styles.mapText}>Finding top-rated professionals around you...</Text>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#fff' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 20, paddingBottom: 10 },
  greeting: { fontSize: 14, color: '#666' },
  locationTitle: { fontSize: 18, fontWeight: 'bold', color: '#000', marginTop: 2 },
  profileBtn: { borderRadius: 20 },
  container: { flex: 1, paddingHorizontal: 20 },
  searchContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F7F7F7', borderRadius: 12, paddingHorizontal: 16, marginTop: 16, height: 52 },
  searchIcon: { marginRight: 10 },
  searchInput: { flex: 1, fontSize: 16, color: '#000' },
  banner: { marginTop: 24, backgroundColor: '#000', borderRadius: 16, padding: 24, flexDirection: 'row', alignItems: 'center' },
  bannerTextContainer: { flex: 1 },
  bannerTitle: { color: '#fff', fontSize: 22, fontWeight: 'bold' },
  bannerSub: { color: '#ddd', marginTop: 4, fontSize: 14 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#000', marginTop: 32, marginBottom: 16 },
  categoriesContainer: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  categoryCard: { width: '48%', backgroundColor: '#F9F9F9', borderRadius: 12, padding: 16, alignItems: 'center', marginBottom: 16 },
  iconContainer: { width: 56, height: 56, backgroundColor: '#fff', borderRadius: 28, justifyContent: 'center', alignItems: 'center', marginBottom: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 },
  categoryName: { fontSize: 14, fontWeight: '600', color: '#333' },
  mapPlaceholder: { height: 180, backgroundColor: '#F7F7F7', borderRadius: 16, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#EAEAEA', borderStyle: 'dashed' },
  mapText: { marginTop: 12, color: '#888', fontSize: 14 },
});
