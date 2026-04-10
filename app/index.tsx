import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons'; // Iconos para mantener el estilo simple

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  // CONFIGURACIÓN REMOTA
  const API_URL = 'https://dausystems.utvt.cloud/api'; 

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Atención", "Por favor ingresa todos los campos.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const res = await response.json();

      if (res.success) {
        // Redirigir al dashboard si las credenciales en db_dausystems son correctas
        router.replace('/dashboard'); 
      } else {
        Alert.alert("Error de Acceso", res.message || "Credenciales incorrectas");
      }
    } catch (error) {
      Alert.alert("Error de Conexión", "No se pudo establecer contacto con el servidor remoto.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Icono decorativo simple */}
      <View style={styles.iconContainer}>
        <Feather name="shield" size={60} color="#22c55e" />
      </View>

      <Text style={styles.title}>Bienvenido</Text>
      <Text style={styles.subtitle}>Inicia sesión para gestionar tu negocio</Text>

      <View style={styles.inputContainer}>
        <Feather name="mail" size={20} color="#94a3b8" style={styles.inputIcon} />
        <TextInput 
          style={styles.input} 
          placeholder="Correo electrónico" 
          placeholderTextColor="#94a3b8"
          value={email} 
          onChangeText={setEmail} 
          autoCapitalize="none"
          keyboardType="email-address"
        />
      </View>

      <View style={styles.inputContainer}>
        <Feather name="lock" size={20} color="#94a3b8" style={styles.inputIcon} />
        <TextInput 
          style={styles.input} 
          placeholder="Contraseña" 
          placeholderTextColor="#94a3b8"
          secureTextEntry 
          value={password} 
          onChangeText={setPassword} 
        />
      </View>

      <TouchableOpacity 
        style={[styles.button, loading && { backgroundColor: '#86efac' }]} 
        onPress={handleLogin}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>INGRESAR</Text>
        )}
      </TouchableOpacity>
      
      <Text style={styles.footerText}>DAU SYSTEMS v1.0</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 30, backgroundColor: '#fff' },
  iconContainer: { alignItems: 'center', marginBottom: 20 },
  title: { fontSize: 32, fontWeight: 'bold', color: '#1e293b', textAlign: 'center' },
  subtitle: { fontSize: 16, color: '#64748b', textAlign: 'center', marginBottom: 40, marginTop: 5 },
  
  inputContainer: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: '#f1f5f9', 
    borderRadius: 12, 
    marginBottom: 15,
    paddingHorizontal: 15
  },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, paddingVertical: 15, color: '#1e293b', fontSize: 16 },
  
  button: { 
    backgroundColor: '#22c55e', 
    padding: 18, 
    borderRadius: 12, 
    alignItems: 'center', 
    marginTop: 10,
    elevation: 2
  },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16, letterSpacing: 1 },
  footerText: { textAlign: 'center', color: '#cbd5e1', marginTop: 50, fontSize: 12, fontWeight: 'bold' }
});