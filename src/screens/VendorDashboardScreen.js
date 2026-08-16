import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, SafeAreaView, Switch } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../../utils/supabase';

export default function VendorDashboardScreen() {
  const [isOnline, setIsOnline] = useState(true);

  async function handleLogout() {
    await supabase.auth.signOut();
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Vendor Dashboard</Text>
          <Text style={styles.name}>Welcome back</Text>
        </View>
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={24} color="#000" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        
        {/* Status Toggle */}
        <View style={styles.statusCard}>
          <View>
            <Text style={styles.statusTitle}>You are {isOnline ? 'Online' : 'Offline'}</Text>
            <Text style={styles.statusSub}>
              {isOnline ? 'Searching for nearby orders...' : 'Go online to receive orders'}
            </Text>
          </View>
          <Switch
            trackColor={{ false: '#EAEAEA', true: '#000' }}
            thumbColor={'#fff'}
            ios_backgroundColor="#EAEAEA"
            onValueChange={setIsOnline}
            value={isOnline}
          />
        </View>

        {/* Earnings Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>Today's Earnings</Text>
            <Text style={styles.statValue}>₹0</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>Completed Tasks</Text>
            <Text style={styles.statValue}>0</Text>
          </View>
        </View>

        {/* Active Orders List Placeholder */}
        <Text style={styles.sectionTitle}>Incoming Orders</Text>
        
        {isOnline ? (
          <View style={styles.emptyState}>
            <Ionicons name="time-outline" size={48} color="#ccc" />
            <Text style={styles.emptyStateText}>Waiting for new requests within 2km...</Text>
            <Text style={styles.emptyStateSub}>(Orders expire in 60s if not accepted)</Text>
          </View>
        ) : (
          <View style={styles.emptyState}>
            <Ionicons name="moon-outline" size={48} color="#ccc" />
            <Text style={styles.emptyStateText}>You are currently offline</Text>
          </View>
        )}

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F9F9F9',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  greeting: {
    fontSize: 14,
    color: '#666',
  },
  name: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
    marginTop: 2,
  },
  logoutBtn: {
    width: 40,
    height: 40,
    backgroundColor: '#F0F0F0',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  statusCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  statusTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
  },
  statusSub: {
    fontSize: 13,
    color: '#666',
    marginTop: 4,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  statBox: {
    width: '48%',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  statLabel: {
    fontSize: 13,
    color: '#666',
    marginBottom: 8,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
    marginTop: 32,
    marginBottom: 16,
  },
  emptyState: {
    height: 200,
    backgroundColor: '#fff',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  emptyStateText: {
    marginTop: 16,
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
  },
  emptyStateSub: {
    marginTop: 8,
    fontSize: 13,
    color: '#888',
  }
});
