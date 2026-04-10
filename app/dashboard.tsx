import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  ActivityIndicator, 
  TouchableOpacity, 
  SafeAreaView 
} from 'react-native';
import { Stack, useRouter } from 'expo-router';

// IMPORTAMOS ICONOS SIMPLES
import { Feather } from '@expo/vector-icons'; 

export default function Dashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [info, setInfo] = useState({
    user: { name: '', store_name: '' },
    stats: { ingresos: "0.00", gastos: "0.00", ganancia: "0.00", alertas: 0 }
  });

  const BASE_URL = 'https://dausystems.utvt.cloud/api'; 

  const loadData = async () => {
    try {
      const response = await fetch(`${BASE_URL}/dashboard_data.php?user_id=1`);
      const json = await response.json();
      if (json.success && json.data) {
        setInfo({
          user: json.data.perfil || { name: 'Usuario', store_name: 'Mi Tienda' },
          stats: json.data.stats || { ingresos: "0.00", gastos: "0.00", ganancia: "0.00", alertas: 0 }
        });
      }
    } catch (error) {
      console.log("Error cargando Dashboard:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#22c55e" />
      </View>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f8fafc' }}>
      <Stack.Screen options={{ headerShown: false }} />
      
      <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 100 }}>
        
        {/* HEADER CON ICONO DE CERRAR SESIÓN */}
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.storeName}>{info.user?.store_name || "Mi Negocio"}</Text>
            <Text style={styles.welcome}>Bienvenido, {info.user?.name || "Usuario"}</Text>
          </View>
          
          <TouchableOpacity 
            style={styles.logoutHeaderBtn} 
            onPress={() => router.replace('/')}
          >
            <Feather name="log-out" size={22} color="#ef4444" />
          </TouchableOpacity>
        </View>

        {/* TARJETAS DE ESTADÍSTICAS */}
        <View style={styles.grid}>
          <View style={styles.card}>
            <Feather name="trending-up" size={20} color="#22c55e" />
            <Text style={styles.label}>Ingresos</Text>
            <Text style={styles.val}>${info.stats?.ingresos}</Text>
          </View>

          <View style={styles.card}>
            <Feather name="trending-down" size={20} color="#ef4444" />
            <Text style={styles.label}>Gastos</Text>
            <Text style={[styles.val, {color: '#ef4444'}]}>${info.stats?.gastos}</Text>
          </View>

          <View style={[styles.card, {width: '100%'}]}>
            <Feather name="dollar-sign" size={20} color="#3b82f6" />
            <Text style={styles.label}>Ganancia Total</Text>
            <Text style={[styles.val, {color: '#3b82f6'}]}>${info.stats?.ganancia}</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Acciones Rápidas</Text>
        
        <TouchableOpacity style={styles.actionButton} onPress={() => router.push('/pos')}>
          <View style={styles.actionContent}>
            <Feather name="shopping-cart" size={20} color="#334155" style={{marginRight: 10}} />
            <Text style={styles.actionButtonText}>Nueva Venta (POS)</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton} onPress={() => router.push('/inventory')}>
          <View style={styles.actionContent}>
            <Feather name="package" size={20} color="#334155" style={{marginRight: 10}} />
            <Text style={styles.actionButtonText}>Gestionar Inventario</Text>
          </View>
        </TouchableOpacity>

      </ScrollView>

      {/* MENÚ INFERIOR (TAB BAR) CON ICONOS */}
      <View style={styles.tabBar}>
        <TouchableOpacity style={styles.tabItem} onPress={() => router.replace('/dashboard')}>
          <Feather name="home" size={24} color="#22c55e" />
          <Text style={[styles.tabText, { color: '#22c55e' }]}>Inicio</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.tabItem} onPress={() => router.push('/inventory')}>
          <Feather name="package" size={24} color="#64748b" />
          <Text style={styles.tabText}>Stock</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.tabItem} onPress={() => router.push('/pos')}>
          <Feather name="shopping-bag" size={24} color="#64748b" />
          <Text style={styles.tabText}>POS</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.tabItem} onPress={() => router.replace('/')}>
          <Feather name="power" size={24} color="#ef4444" />
          <Text style={[styles.tabText, { color: '#ef4444' }]}>Salir</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  headerRow: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    marginBottom: 25, 
    marginTop: 20 
  },
  storeName: { fontSize: 26, fontWeight: 'bold', color: '#1e293b' },
  welcome: { fontSize: 16, color: '#64748b' },
  logoutHeaderBtn: { padding: 10, backgroundColor: '#fee2e2', borderRadius: 10 },
  
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  card: { backgroundColor: '#fff', width: '48%', padding: 15, borderRadius: 15, marginBottom: 15, elevation: 3 },
  label: { fontSize: 12, color: '#94a3b8', fontWeight: 'bold', marginTop: 5 },
  val: { fontSize: 20, fontWeight: 'bold', color: '#22c55e', marginTop: 5 },
  
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#1e293b', marginTop: 10, marginBottom: 15 },
  actionButton: { backgroundColor: '#fff', padding: 18, borderRadius: 12, marginBottom: 10, borderWidth: 1, borderColor: '#e2e8f0' },
  actionContent: { flexDirection: 'row', alignItems: 'center' },
  actionButtonText: { fontSize: 16, fontWeight: '600', color: '#334155' },
  
  tabBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 80,
    backgroundColor: '#fff',
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingBottom: 20,
    elevation: 20,
  },
  tabItem: { alignItems: 'center' },
  tabText: { fontSize: 12, color: '#64748b', marginTop: 4, fontWeight: '500' }
});