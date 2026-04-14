import { useState, useEffect } from 'react';
import { View, Text, TextInput, Button, FlatList, StyleSheet, Alert } from 'react-native';
import { supabase } from '../../src/api/supabase';
import { useAuth } from '../../src/contexts/AuthContext';

interface Note {
  id: string;
  content: string;
}

export default function VaultScreen() {
  const { session } = useAuth();
  const [notes, setNotes] = useState<Note[]>([]);
  const [newNote, setNewNote] = useState('');

  // Busca as notas assim que a tela abre
  useEffect(() => {
    fetchNotes();
  }, []);

  async function fetchNotes() {
    const { data, error } = await supabase
      .from('secret_notes')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) Alert.alert('Erro', error.message);
    else setNotes(data || []);
  }

  async function addNote() {
    if (!newNote.trim()) return;

    const { error } = await supabase.from('secret_notes').insert({
      content: newNote,
      user_id: session?.user.id, // O ID vem com segurança do Contexto!
    });

    if (error) {
      Alert.alert('Erro ao salvar', error.message);
    } else {
      setNewNote('');
      fetchNotes(); // Recarrega a lista para mostrar a nova nota
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.userEmail}>{session?.user.email}</Text>
        <Button title="Sair" onPress={() => supabase.auth.signOut()} color="red" />
      </View>

      <Text style={styles.title}>Seus Segredos</Text>

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Escreva algo secreto..."
          value={newNote}
          onChangeText={setNewNote}
        />
        <Button title="Salvar" onPress={addNote} />
      </View>

      <FlatList
        data={notes}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.noteCard}>
            <Text style={styles.noteText}>{item.content}</Text>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.emptyText}>Nenhum segredo guardado ainda.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, paddingTop: 50, backgroundColor: '#121212' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 30 },
  userEmail: { color: '#aaa', fontSize: 14 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#fff', marginBottom: 20 },
  inputRow: { flexDirection: 'row', marginBottom: 20, gap: 10 },
  input: { flex: 1, backgroundColor: '#333', color: '#fff', padding: 15, borderRadius: 8 },
  noteCard: { backgroundColor: '#1e1e1e', padding: 20, borderRadius: 8, marginBottom: 10, borderLeftWidth: 4, borderLeftColor: '#0a0' },
  noteText: { color: '#fff', fontSize: 16 },
  emptyText: { color: '#666', textAlign: 'center', marginTop: 40 }
});
