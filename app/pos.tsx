import React, { useState, useEffect } from 'react';
import { 
  View, Text, StyleSheet, FlatList, TextInput, 
  TouchableOpacity, Alert, SafeAreaView, ActivityIndicator 
} from 'react-native';
import { Stack } from 'expo-router';
import { Feather } from '@expo/vector-icons'; 

export default function SalesScreen() {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [cart, setCart] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  // CONFIGURACIÓN REMOTA
  const BASE_URL = 'https://dausystems.utvt.cloud/api';

  const loadProducts = async () => {
    try {
      const res = await fetch(`${BASE_URL}/inventory.php?user_id=1`);
      const json = await res.json();
      if (json.success) {
        setProducts(json.data);
        setFilteredProducts(json.data);
      }
    } catch (e) { 
      console.log("Error cargando productos para venta"); 
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadProducts(); }, []);

  const handleSearch = (text: string) => {
    setSearchText(text);
    if (text.trim() === '') {
      setFilteredProducts(products);
    } else {
      const filtered = products.filter(p => 
        p.name.toLowerCase().includes(text.toLowerCase()) || 
        (p.code && p.code.toLowerCase().includes(text.toLowerCase()))
      );
      setFilteredProducts(filtered);
    }
  };

  const addToCart = (product) => {
    if (product.stock <= 0) {
      Alert.alert("Sin existencias", "Este producto no tiene stock disponible.");
      return;
    }

    const existing = cart.find(item => item.id === product.id);
    if (existing) {
      if (existing.quantity >= product.stock) {
        Alert.alert("Límite de stock", "No puedes agregar más de lo que hay en estante.");
        return;
      }
      setCart(cart.map(item => 
        item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
      ));
    } else {
      setCart([...cart, { ...product, quantity: 1 }]);
    }
    setTotal(prev => prev + parseFloat(product.sell_price));
  };

  const handleCheckout = async () => {
    if (cart.length === 0) return;

    Alert.alert(
      "Confirmar Venta",
      `¿Deseas cobrar $${total.toFixed(2)}?`,
      [
        { text: "Cancelar", style: "cancel" },
        { text: "Confirmar", onPress: processSale }
      ]
    );
  };

  const processSale = async () => {
    try {
      const res = await fetch(`${BASE_URL}/process_sale.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: 1, items: cart, total: total }),
      });
      const result = await res.json();

      if (result.success) {
        Alert.alert("¡Venta Realizada!", "El stock se ha actualizado correctamente.");
        setCart([]);
        setTotal(0);
        loadProducts(); // Refrescar lista de productos con el nuevo stock
      } else {
        Alert.alert("Error", result.message);
      }
    } catch (e) { 
      Alert.alert("Error de red", "No se pudo conectar con el servidor para procesar el pago."); 
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ title: 'Caja Registradora', headerShown: true }} />

      {/* BUSCADOR CON ICONO */}
      <View style={styles.searchSection}>
        <View style={styles.searchBar}>
          <Feather name="search" size={18} color="#94a3b8" />
          <TextInput 
            style={styles.searchInput}
            placeholder="Buscar producto..."
            placeholderTextColor="#94a3b8"
            value={searchText}
            onChangeText={handleSearch}
          />
        </View>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#22c55e" style={{marginTop: 20}} />
      ) : (
        <FlatList
          data={filteredProducts}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={{ paddingBottom: 200 }}
          renderItem={({ item }) => (
            <TouchableOpacity 
              style={[styles.productItem, item.stock <= 0 && styles.outOfStock]} 
              onPress={() => addToCart(item)}
              disabled={item.stock <= 0}
            >
              <View style={{flex: 1}}>
                <Text style={styles.productName}>{item.name}</Text>
                <Text style={styles.productStock}>
                   {item.stock > 0 ? `Stock: ${item.stock}` : "Agotado"}
                </Text>
              </View>
              <Text style={styles.productPrice}>${parseFloat(item.sell_price).toFixed(2)}</Text>
              <View style={styles.addButton}>
                <Feather name="plus" size={18} color="#fff" />
              </View>
            </TouchableOpacity>
          )}
          ListEmptyComponent={<Text style={styles.empty}>No se encontraron productos en la nube.</Text>}
        />
      )}

      {/* PANEL DE COBRO INFERIOR */}
      {cart.length > 0 && (
        <View style={styles.cartContainer}>
          <View style={styles.cartInfo}>
            <Text style={styles.cartTitle}>{cart.length} productos en lista</Text>
            <TouchableOpacity onPress={() => {setCart([]); setTotal(0);}}>
              <Text style={styles.btnCancel}>Vaciar</Text>
            </TouchableOpacity>
          </View>
          
          <Text style={styles.totalText}>Total: ${total.toFixed(2)}</Text>
          
          <TouchableOpacity style={styles.btnCheckout} onPress={handleCheckout}>
            <Feather name="check-circle" size={20} color="#fff" style={{marginRight: 10}} />
            <Text style={styles.btnText}>FINALIZAR COBRO</Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f1f5f9' },
  searchSection: { padding: 15, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  searchBar: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: '#f8fafc', 
    paddingHorizontal: 15, 
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0'
  },
  searchInput: { flex: 1, padding: 12, fontSize: 16, color: '#1e293b' },
  
  productItem: { 
    flexDirection: 'row', backgroundColor: '#fff', padding: 18, 
    marginHorizontal: 15, marginTop: 10, borderRadius: 15, alignItems: 'center',
    elevation: 2
  },
  outOfStock: { opacity: 0.5, backgroundColor: '#f8fafc' },
  productName: { fontSize: 16, fontWeight: 'bold', color: '#1e293b' },
  productStock: { fontSize: 12, color: '#64748b', marginTop: 2 },
  productPrice: { fontSize: 18, fontWeight: 'bold', color: '#22c55e', marginRight: 15 },
  addButton: { backgroundColor: '#22c55e', width: 32, height: 32, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  empty: { textAlign: 'center', marginTop: 30, color: '#94a3b8' },
  
  cartContainer: { 
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: '#fff', padding: 25, borderTopLeftRadius: 30, borderTopRightRadius: 30,
    elevation: 25, shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 10
  },
  cartInfo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 },
  cartTitle: { fontSize: 14, color: '#94a3b8', fontWeight: '600' },
  totalText: { fontSize: 32, fontWeight: 'bold', color: '#0f172a', marginBottom: 20 },
  btnCheckout: { 
    backgroundColor: '#22c55e', 
    flexDirection: 'row',
    padding: 20, 
    borderRadius: 15, 
    alignItems: 'center', 
    justifyContent: 'center',
    elevation: 5
  },
  btnText: { color: '#fff', fontWeight: 'bold', fontSize: 18, letterSpacing: 1 },
  btnCancel: { color: '#ef4444', fontWeight: 'bold', fontSize: 14, padding: 5 }
});