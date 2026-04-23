import React, { useState } from 'react';
import { StyleSheet, View, Text, FlatList, TouchableOpacity, TextInput, Modal, Alert, ScrollView } from 'react-native';
import { useApp } from '@/context/AppContext';
import { GradingRecord, BELT_LEVELS, Student } from '@/types';

export default function GradingScreen() {
  const { students, grading, addGrading, getGradingForStudent, updateStudent } = useApp();
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [newBelt, setNewBelt] = useState('');
  const [notes, setNotes] = useState('');

  const getBeltName = (beltId: string) => {
    const belt = BELT_LEVELS.find(b => b.id === beltId);
    return belt?.name || beltId;
  };

  const getBeltColor = (beltId: string) => {
    const belt = BELT_LEVELS.find(b => b.id === beltId);
    return belt?.color || '#ccc';
  };

  const handlePromote = () => {
    if (!selectedStudent || !newBelt) {
      Alert.alert('Error', 'Please select a student and new belt level');
      return;
    }

    addGrading({
      studentId: selectedStudent.id,
      previousBelt: selectedStudent.beltLevel,
      newBelt: newBelt,
      gradingDate: new Date().toISOString().split('T')[0],
      result: 'passed',
      notes: notes,
    });

    updateStudent(selectedStudent.id, { beltLevel: newBelt });

    resetForm();
    Alert.alert('Success', `${selectedStudent.name} promoted to ${getBeltName(newBelt)}!`);
  };

  const resetForm = () => {
    setModalVisible(false);
    setSelectedStudent(null);
    setNewBelt('');
    setNotes('');
  };

  const renderGradingRecord = ({ item }: { item: GradingRecord }) => {
    const student = students.find(s => s.id === item.studentId);
    return (
      <View style={styles.card}>
        <View style={styles.cardContent}>
          <View style={styles.studentInfo}>
            <Text style={styles.studentName}>{student?.name || 'Unknown'}</Text>
            <View style={styles.beltChange}>
              <View style={[styles.beltBadge, { backgroundColor: getBeltColor(item.previousBelt) }]}>
                <Text style={styles.beltText}>{getBeltName(item.previousBelt)}</Text>
              </View>
              <Text style={styles.arrow}>→</Text>
              <View style={[styles.beltBadge, { backgroundColor: getBeltColor(item.newBelt) }]}>
                <Text style={[styles.beltText, item.newBelt.includes('black') && styles.blackBeltText]}>
                  {getBeltName(item.newBelt)}
                </Text>
              </View>
            </View>
            <Text style={styles.date}>Date: {item.gradingDate}</Text>
            <View style={[styles.resultBadge, item.result === 'passed' ? styles.passedBadge : item.result === 'failed' ? styles.failedBadge : styles.pendingBadge]}>
              <Text style={styles.resultText}>{item.result.toUpperCase()}</Text>
            </View>
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Grading</Text>
      <Text style={styles.subtitle}>Belt promotion records</Text>

      <FlatList
        data={grading}
        renderItem={renderGradingRecord}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={styles.emptyText}>No grading records yet</Text>}
      />

      <TouchableOpacity style={styles.fab} onPress={() => setModalVisible(true)}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Promote Student</Text>
            
            <Text style={styles.label}>Select Student</Text>
            <ScrollView style={styles.studentList} showsVerticalScrollIndicator={false}>
              {students.filter(s => s.isActive).map(student => (
                <TouchableOpacity
                  key={student.id}
                  style={[styles.studentOption, selectedStudent?.id === student.id && styles.selectedStudent]}
                  onPress={() => setSelectedStudent(student)}
                >
                  <View style={[styles.miniBelt, { backgroundColor: getBeltColor(student.beltLevel) }]} />
                  <Text>{student.name} ({getBeltName(student.beltLevel)})</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text style={styles.label}>New Belt Level</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.beltScroll}>
              {BELT_LEVELS.filter(b => b.order > (selectedStudent ? BELT_LEVELS.find(bl => bl.id === selectedStudent.beltLevel)?.order || 0 : 0)).map(belt => (
                <TouchableOpacity
                  key={belt.id}
                  style={[styles.beltOption, newBelt === belt.id && styles.selectedBelt]}
                  onPress={() => setNewBelt(belt.id)}
                >
                  <View style={[styles.beltCircle, { backgroundColor: belt.color }]} />
                  <Text style={styles.beltName}>{belt.name}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <TextInput
              style={styles.input}
              placeholder="Notes (optional)"
              value={notes}
              onChangeText={setNotes}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.cancelButton} onPress={resetForm}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveButton} onPress={handlePromote}>
                <Text style={styles.saveButtonText}>Promote</Text>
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
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 12, elevation: 2 },
  cardContent: { flexDirection: 'row', alignItems: 'center' },
  studentInfo: { flex: 1 },
  studentName: { fontSize: 18, fontWeight: '600', marginBottom: 8 },
  beltChange: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  beltBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, marginRight: 8 },
  beltText: { fontSize: 12, fontWeight: '600', color: '#333' },
  blackBeltText: { color: '#fff' },
  arrow: { fontSize: 18, marginRight: 8, color: '#666' },
  date: { fontSize: 14, color: '#666', marginBottom: 4 },
  resultBadge: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 8 },
  passedBadge: { backgroundColor: '#4CAF50' },
  failedBadge: { backgroundColor: '#f44336' },
  pendingBadge: { backgroundColor: '#FF9800' },
  resultText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  emptyText: { textAlign: 'center', color: '#666', marginTop: 40 },
  fab: { position: 'absolute', right: 20, bottom: 20, width: 56, height: 56, borderRadius: 28, backgroundColor: '#FF9800', justifyContent: 'center', alignItems: 'center', elevation: 4 },
  fabText: { fontSize: 28, color: '#fff' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
  modalContent: { backgroundColor: '#fff', borderRadius: 16, padding: 20, maxHeight: '80%' },
  modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 16, textAlign: 'center' },
  label: { fontSize: 16, fontWeight: '600', marginBottom: 8, marginTop: 12 },
  studentList: { maxHeight: 150, borderWidth: 1, borderColor: '#ddd', borderRadius: 8 },
  studentOption: { flexDirection: 'row', alignItems: 'center', padding: 12, borderBottomWidth: 1, borderBottomColor: '#eee' },
  miniBelt: { width: 16, height: 16, borderRadius: 8, marginRight: 8 },
  selectedStudent: { backgroundColor: '#e3f2fd' },
  beltScroll: { marginBottom: 12 },
  beltOption: { alignItems: 'center', marginRight: 16, padding: 12, borderRadius: 12, borderWidth: 2, borderColor: 'transparent' },
  selectedBelt: { borderColor: '#2196F3', backgroundColor: '#e3f2fd' },
  beltCircle: { width: 40, height: 40, borderRadius: 20, borderWidth: 1, borderColor: '#ccc' },
  beltName: { fontSize: 12, marginTop: 4, textAlign: 'center' },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 12, fontSize: 16, marginTop: 12 },
  modalButtons: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 16 },
  cancelButton: { flex: 1, padding: 12, marginRight: 8, backgroundColor: '#ccc', borderRadius: 8, alignItems: 'center' },
  cancelButtonText: { color: '#fff', fontWeight: '600' },
  saveButton: { flex: 1, padding: 12, marginLeft: 8, backgroundColor: '#FF9800', borderRadius: 8, alignItems: 'center' },
  saveButtonText: { color: '#fff', fontWeight: '600' },
});