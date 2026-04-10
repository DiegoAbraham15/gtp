import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter, usePathname } from 'expo-router';

export default function BottomMenu() {
  const router = useRouter();
  const pathname = usePathname();

  if (pathname === '/') return null;

  const tabs = [
    { name: 'Inicio', route: '/dashboard' },
    { name: 'Stock', route: '/inventory' },
    { name: 'Venta', route: '/pos' },
  ];

  return (
    <View style={styles.tabBar}>
      {tabs.map((tab) => (
        <TouchableOpacity 
          key={tab.route} 
          style={styles.tabItem} 
          onPress={() => router.replace(tab.route as any)}
        >
          <Text style={[
            styles.tabIcon, 
            pathname === tab.route && { color: '#22c55e' }
          ]}>{}</Text>
          <Text style={[
            styles.tabText, 
            pathname === tab.route && { color: '#22c55e', fontWeight: 'bold' }
          ]}>{tab.name}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 65,
    backgroundColor: '#fff',
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingBottom: 5,
    elevation: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  tabItem: { alignItems: 'center', justifyContent: 'center', flex: 1 },
  tabIcon: { fontSize: 20 },
  tabText: { fontSize: 11, color: '#64748b', marginTop: 2 }
});