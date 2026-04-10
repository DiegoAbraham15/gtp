import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TextInput, 
  TouchableOpacity, 
  Modal, 
  Alert, 
  ScrollView, 
  SafeAreaView,
  ActivityIndicator,
  RefreshControl
} from 'react-native';
import { Stack } from 'expo-router';
import { Feather } from '@expo/vector-icons'; 

export default function InventoryScreen() {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [form, setForm] = useState({ 
    id: null, 
    name: '', 
    code: '', 
    stock: '', 
    cost_price: '', 
    sell_price: '' 
  });

  // URL REMOTA CENTRALIZADA
  const BASE_URL = 'https://dausystems.utvt.cloud/api';

  const loadData = async () => {
    try {
      const res = await fetch(`${BASE_URL}/inventory.php?user_id=1`);
      const json = await res.json();
      if (json.success) {
        setProducts(json.data);
        setFilteredProducts(json.data);
      }
    } catch (e) { 
      console.log("Error cargando inventario remota"); 
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const handleSearch = (text: string) => {
    setSearchText(text);
    if (text.trim() === '') {
      setFilteredProducts(products);
    } else {
      const filtered = products.filter(item => 
        item.name.toLowerCase().includes(text.toLowerCase()) || 
        (item.code && item.code.toLowerCase().includes(text.toLowerCase()))
      );
      setFilteredProducts(filtered);
    }
  };

  const openEdit = (item) => {
    setForm({
      id: item.id,
      name: item.name,
      code: item.code || '',
      stock: item.stock.toString(),
      cost_price: item.cost_price.toString(),
      sell_price: item.sell_price.toString()
    });
    setModalVisible(true);
  };

  const confirmDelete = (id) => {
    Alert.alert(
      "Eliminar Producto", 
      "¿Estás seguro de que deseas borrar este producto permanentemente?", 
      [
        { text: "Cancelar", style: "cancel" },
        { text: "Sí, Eliminar", style: "destructive", onPress: () => deleteProduct(id) }
      ]
    );
  };

  const deleteProduct = async (id) => {
    try {
      const res = await fetch(`${BASE_URL}/delete_product.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
      const result = await res.json();
      if (result.success) {
        loadData();
      } else { Alert.alert("Error", result.message); }
    } catch (e) { Alert.alert("Error", "No se pudo conectar al servidor."); }
  };

  const handleSave = async () => {
    if (!form.name || !form.stock) {
      Alert.alert("Error", "Nombre y Cantidad son obligatorios");
      return;
    }

    const payload = {
      ...form,
      stock: parseInt(form.stock) || 0,
      cost_price: parseFloat(form.cost_price) || 0,
      sell_price: parseFloat(form.sell_price) || 0,
      user_id: 1
    };

    try {
      const response = await fetch(`${BASE_URL}/add_product.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (result.success) {
        setModalVisible(false);
        setForm({ id: null, name: '', code: '', stock: '', cost_price: '', sell_price: '' });
        loadData();
      } else {
        Alert.alert("Error", result.message);
      }
    } catch (e) { Alert.alert("Error", "Sin conexión con el servidor"); }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ title: 'Inventario Remoto', headerShown: true }} />
      
      <View style={styles.searchContainer}>
        <Feather name="search" size={20} color="#94a3b8" style={{marginRight: 10}} />
        <TextInput 
          style={styles.searchInput}
          placeholder="Buscar producto..."
          placeholderTextColor="#94a3b8"
          value={searchText}
          onChangeText={handleSearch}
        />
        {searchText !== '' && (
          <TouchableOpacity onPress={() => handleSearch('')}>
            <Feather name="x-circle" size={20} color="#64748b" />
          </TouchableOpacity>
        )}
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#22c55e" />
          <Text style={{marginTop: 10, color: '#64748b'}}>Cargando nube...</Text>
        </View>
      ) : (
        <FlatList
          data={filteredProducts}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listPadding}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#22c55e']} />
          }
          ListEmptyComponent={
            <Text style={styles.emptyText}>No hay productos registrados</Text>
          }
          renderItem={({ item }) => (
            <View style={[styles.card, item.stock <= 0 && styles.cardOut]}>
              <View style={{ flex: 1 }}>
                <Text style={styles.cardName}>{item.name}</Text>
                <Text style={styles.cardDetails}>Cant: {item.stock} | {item.code || 'Sin código'}</Text>
              </View>
              <View style={{alignItems: 'flex-end', marginRight: 15}}>
                <Text style={styles.cardPrice}>${item.sell_price}</Text>
              </View>
              
              <View style={styles.actionButtons}>
                <TouchableOpacity onPress={() => openEdit(item)} style={styles.btnIconEdit}>
                  <Feather name="edit-3" size={16} color="#fff" />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => confirmDelete(item.id)} style={styles.btnIconDelete}>
                  <Feather name="trash-2" size={16} color="#fff" />
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      )}

      <TouchableOpacity 
        style={styles.fab} 
        onPress={() => {
          setForm({ id: null, name: '', code: '', stock: '', cost_price: '', sell_price: '' });
          setModalVisible(true);
        }}
      >
        <Feather name="plus" size={30} color="#fff" />
      </TouchableOpacity>

      <Modal visible={modalVisible} animationType="fade" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.modalTitle}>{form.id ? 'Actualizar Producto' : 'Nuevo Ingreso'}</Text>
              
              <Text style={styles.label}>Nombre</Text>
              <TextInput style={styles.input} value={form.name} onChangeText={t => setForm({...form, name: t})} />

              <Text style={styles.label}>Código de barras</Text>
              <TextInput style={styles.input} value={form.code} onChangeText={t => setForm({...form, code: t})} />

              <View style={styles.row}>
                <View style={{flex: 1, marginRight: 10}}>
                  <Text style={styles.label}>Cantidad</Text>
                  <TextInput style={styles.input} keyboardType="numeric" value={form.stock} onChangeText={t => setForm({...form, stock: t})} />
                </View>
                <View style={{flex: 1}}>
                  <Text style={styles.label}>Costo</Text>
                  <TextInput style={styles.input} keyboardType="numeric" value={form.cost_price} onChangeText={t => setForm({...form, cost_price: t})} />
                </View>
              </View>

              <Text style={styles.label}>Precio Venta</Text>
              <TextInput style={styles.input} keyboardType="numeric" value={form.sell_price} onChangeText={t => setForm({...form, sell_price: t})} />
              
              <TouchableOpacity style={styles.btnSave} onPress={handleSave}>
                <Text style={styles.btnSaveText}>GUARDAR CAMBIOS</Text>
              </TouchableOpacity>
              
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Text style={styles.btnCancel}>VOLVER</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f1f5f9' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  searchContainer: { 
    padding: 15, 
    backgroundColor: '#fff', 
    flexDirection: 'row',
    alignItems: 'center',
    margin: 15,
    borderRadius: 15,
    elevation: 3
  },
  searchInput: { flex: 1, color: '#000', fontSize: 16 },
  listPadding: { paddingBottom: 150 },
  card: { 
    flexDirection: 'row', backgroundColor: '#fff', padding: 18, 
    marginHorizontal: 15, marginTop: 10, borderRadius: 15, elevation: 2, alignItems: 'center' 
  },
  cardOut: { borderLeftWidth: 5, borderLeftColor: '#ef4444' },
  cardName: { fontSize: 16, fontWeight: 'bold', color: '#1e293b' },
  cardDetails: { fontSize: 13, color: '#64748b', marginTop: 3 },
  cardPrice: { fontSize: 18, fontWeight: 'bold', color: '#22c55e' },
  actionButtons: { flexDirection: 'row' },
  btnIconEdit: { backgroundColor: '#3b82f6', padding: 10, borderRadius: 8, marginRight: 8 },
  btnIconDelete: { backgroundColor: '#ef4444', padding: 10, borderRadius: 8 },
  fab: { position: 'absolute', bottom: 90, right: 20, width: 65, height: 65, backgroundColor: '#22c55e', borderRadius: 32.5, justifyContent: 'center', alignItems: 'center', elevation: 10 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
  modalContent: { backgroundColor: '#fff', borderRadius: 25, padding: 25, maxHeight: '90%' },
  modalTitle: { fontSize: 22, fontWeight: 'bold', color: '#0f172a', marginBottom: 20, textAlign: 'center' },
  label: { fontSize: 14, fontWeight: 'bold', color: '#64748b', marginBottom: 5 },
  input: { backgroundColor: '#f8fafc', padding: 15, borderRadius: 12, fontSize: 16, color: '#000', marginBottom: 15, borderWidth: 1, borderColor: '#e2e8f0' },
  row: { flexDirection: 'row' },
  btnSave: { backgroundColor: '#22c55e', padding: 18, borderRadius: 15, alignItems: 'center', marginTop: 10 },
  btnSaveText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  btnCancel: { color: '#94a3b8', textAlign: 'center', marginTop: 20, fontWeight: 'bold' },
  emptyText: { textAlign: 'center', marginTop: 40, color: '#94a3b8' }
});