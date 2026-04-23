import React, { useState } from 'react';
import { StyleSheet, View, Text, FlatList, TouchableOpacity, TextInput, Modal, Alert } from 'react-native';
import { useApp } from '@/context/AppContext';
import { Student, BELT_LEVELS } from '@/types';

export default function StudentsScreen() {
  const { students, addStudent, updateStudent, deleteStudent } = useApp();
  const [modalVisible, setModalVisible] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');

  const getBeltColor = (beltId: string) => {
    const belt = BELT_LEVELS.find(b => b.id === beltId);
    return belt?.color || '#ccc';
  };

  const getBeltName = (beltId: string) => {
    const belt = BELT_LEVELS.find(b => b.id === beltId);
    return belt?.name || 'Unknown';
  };

  const handleSave = () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Please enter a name');
      return;
    }

    if (editingStudent) {
      updateStudent(editingStudent.id, { name, email, phone });
    } else {
      addStudent({
        name,
        email,
        phone,
        dateOfBirth: new Date().toISOString().split('T')[0],
        joinDate: new Date().toISOString().split('T')[0],
        beltLevel: 'white',
        isActive: true,
      });
    }

    resetForm();
  };

  const handleEdit = (student: Student) => {
    setEditingStudent(student);
    setName(student.name);
    setEmail(student.email);
    setPhone(student.phone);
    setModalVisible(true);
  };

  const handleDelete = (id: string) => {
    Alert.alert('Delete Student', 'Are you sure you want to delete this student?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteStudent(id) },
    ]);
  };

  const resetForm = () => {
    setModalVisible(false);
    setEditingStudent(null);
    setName('');
    setEmail('');
    setPhone('');
  };

  const renderStudent = ({ item }: { item: Student }) => (
    <TouchableOpacity style={styles.card} onPress={() => handleEdit(item)} onLongPress={() => handleDelete(item.id)}>
      <View style={styles.cardContent}>
        <View style={[styles.beltIndicator, { backgroundColor: getBeltColor(item.beltLevel) }]} />
        <View style={styles.studentInfo}>
          <Text style={styles.studentName}>{item.name}</Text>
          <Text style={styles.studentDetail}>Belt: {getBeltName(item.beltLevel)}</Text>
          <Text style={styles.studentDetail}>{item.email}</Text>
          <Text style={styles.studentDetail}>{item.phone}</Text>
        </View>
        <View style={[styles.statusBadge, item.isActive ? styles.activeBadge : styles.inactiveBadge]}>
          <Text style={styles.statusText}>{item.isActive ? 'Active' : 'Inactive'}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Students</Text>
      <Text style={styles.subtitle}>{students.length} total students</Text>

      <FlatList
        data={students}
        renderItem={renderStudent}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
      />

      <TouchableOpacity style={styles.fab} onPress={() => setModalVisible(true)}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{editingStudent ? 'Edit Student' : 'Add Student'}</Text>
            
            <TextInput
              style={styles.input}
              placeholder="Name"
              value={name}
              onChangeText={setName}
            />
            <TextInput
              style={styles.input}
              placeholder="Email"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
            />
            <TextInput
              style={styles.input}
              placeholder="Phone"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.cancelButton} onPress={resetForm}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
                <Text style={styles.saveButtonText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', padding: 16 },
  title: { fontSize: 28, fontWeight: 'bold', marginBottom: 4 },
  subtitle: { fontSize: 14, color: '#666', marginBottom: 16 },
  list: { paddingBottom: 80 },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 12, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4 },
  cardContent: { flexDirection: 'row', alignItems: 'center' },
  beltIndicator: { width: 8, height: 60, borderRadius: 4, marginRight: 12 },
  studentInfo: { flex: 1 },
  studentName: { fontSize: 18, fontWeight: '600' },
  studentDetail: { fontSize: 14, color: '#666', marginTop: 2 },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  activeBadge: { backgroundColor: '#4CAF50' },
  inactiveBadge: { backgroundColor: '#ccc' },
  statusText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  fab: { position: 'absolute', right: 20, bottom: 20, width: 56, height: 56, borderRadius: 28, backgroundColor: '#2196F3', justifyContent: 'center', alignItems: 'center', elevation: 4 },
  fabText: { fontSize: 28, color: '#fff' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
  modalContent: { backgroundColor: '#fff', borderRadius: 16, padding: 20 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 16, textAlign: 'center' },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 12, marginBottom: 12, fontSize: 16 },
  modalButtons: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  cancelButton: { flex: 1, padding: 12, marginRight: 8, backgroundColor: '#ccc', borderRadius: 8, alignItems: 'center' },
  cancelButtonText: { color: '#fff', fontWeight: '600' },
  saveButton: { flex: 1, padding: 12, marginLeft: 8, backgroundColor: '#2196F3', borderRadius: 8, alignItems: 'center' },
  saveButtonText: { color: '#fff', fontWeight: '600' },
});