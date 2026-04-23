import { useApp } from '@/context/AppContext';
import { FeeRecord, Student } from '@/types';
import React, { useState } from 'react';
import { Alert, FlatList, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function FeesScreen() {
  const { students, fees, addFee, updateFee, getFeesForStudent } = useApp();
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');

  const getStudentName = (id: string) => {
    const student = students.find(s => s.id === id);
    return student?.name || 'Unknown';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return '#4CAF50';
      case 'pending': return '#FF9800';
      case 'overdue': return '#f44336';
      default: return '#ccc';
    }
  };

  const handleCreateFee = () => {
    if (!selectedStudent || !amount || !description || !dueDate) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    addFee({
      studentId: selectedStudent.id,
      amount: parseFloat(amount),
      dueDate: dueDate,
      paidDate: null,
      status: 'pending',
      description: description,
    });

    resetForm();
    Alert.alert('Success', 'Fee created successfully');
  };

  const handleMarkPaid = (feeId: string) => {
    updateFee(feeId, {
      paidDate: new Date().toISOString().split('T')[0],
      status: 'paid',
    });
    Alert.alert('Success', 'Payment recorded');
  };

  const resetForm = () => {
    setModalVisible(false);
    setSelectedStudent(null);
    setAmount('');
    setDescription('');
    setDueDate('');
  };

  const totalPending = fees.filter(f => f.status === 'pending').reduce((sum, f) => sum + f.amount, 0);
  const totalOverdue = fees.filter(f => f.status === 'overdue').reduce((sum, f) => sum + f.amount, 0);
  const totalPaid = fees.filter(f => f.status === 'paid').reduce((sum, f) => sum + f.amount, 0);

  const renderFeeRecord = ({ item }: { item: FeeRecord }) => (
    <View style={styles.card}>
      <View style={styles.cardContent}>
        <View style={styles.feeInfo}>
          <Text style={styles.studentName}>{getStudentName(item.studentId)}</Text>
          <Text style={styles.description}>{item.description}</Text>
          <Text style={styles.amount}>AED {item.amount.toFixed(2)}</Text>
          <Text style={styles.date}>Due: {item.dueDate}</Text>
          {item.paidDate && <Text style={styles.paidDate}>Paid: {item.paidDate}</Text>}
        </View>
        <View style={styles.feeActions}>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
            <Text style={styles.statusText}>{item.status.toUpperCase()}</Text>
          </View>
          {item.status !== 'paid' && (
            <TouchableOpacity style={styles.payButton} onPress={() => handleMarkPaid(item.id)}>
              <Text style={styles.payButtonText}>Mark Paid</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Fees</Text>
      <Text style={styles.subtitle}>Track payments and dues</Text>

      <View style={styles.summaryRow}>
        <View style={[styles.summaryCard, { backgroundColor: '#e8f5e9' }]}>
          <Text style={styles.summaryLabel}>Paid</Text>
          <Text style={[styles.summaryAmount, { color: '#4CAF50' }]}>AED {totalPaid.toFixed(2)}</Text>
        </View>
        <View style={[styles.summaryCard, { backgroundColor: '#fff3e0' }]}>
          <Text style={styles.summaryLabel}>Pending</Text>
          <Text style={[styles.summaryAmount, { color: '#FF9800' }]}>AED {totalPending.toFixed(2)}</Text>
        </View>
        <View style={[styles.summaryCard, { backgroundColor: '#ffebee' }]}>
          <Text style={styles.summaryLabel}>Overdue</Text>
          <Text style={[styles.summaryAmount, { color: '#f44336' }]}>AED {totalOverdue.toFixed(2)}</Text>
        </View>
      </View>

      <FlatList
        data={fees}
        renderItem={renderFeeRecord}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={styles.emptyText}>No fee records yet</Text>}
      />

      <TouchableOpacity style={styles.fab} onPress={() => setModalVisible(true)}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Create Fee</Text>
            
            <Text style={styles.label}>Select Student</Text>
            <ScrollView style={styles.studentList} showsVerticalScrollIndicator={false}>
              {students.filter(s => s.isActive).map(student => (
                <TouchableOpacity
                  key={student.id}
                  style={[styles.studentOption, selectedStudent?.id === student.id && styles.selectedStudent]}
                  onPress={() => setSelectedStudent(student)}
                >
                  <Text>{student.name}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <TextInput
              style={styles.input}
              placeholder="Amount (AED)"
              value={amount}
              onChangeText={setAmount}
              keyboardType="numeric"
            />
            <TextInput
              style={styles.input}
              placeholder="Description (e.g., Monthly Fee - May 2024)"
              value={description}
              onChangeText={setDescription}
            />
            <TextInput
              style={styles.input}
              placeholder="Due Date (YYYY-MM-DD)"
              value={dueDate}
              onChangeText={setDueDate}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.cancelButton} onPress={resetForm}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveButton} onPress={handleCreateFee}>
                <Text style={styles.saveButtonText}>Create</Text>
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
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  summaryCard: { flex: 1, padding: 12, borderRadius: 12, marginHorizontal: 4, alignItems: 'center' },
  summaryLabel: { fontSize: 12, color: '#666', marginBottom: 4 },
  summaryAmount: { fontSize: 18, fontWeight: 'bold' },
  list: { paddingBottom: 80 },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 12, elevation: 2 },
  cardContent: { flexDirection: 'row', justifyContent: 'space-between' },
  feeInfo: { flex: 1 },
  studentName: { fontSize: 16, fontWeight: '600', marginBottom: 4 },
  description: { fontSize: 14, color: '#666', marginBottom: 4 },
  amount: { fontSize: 20, fontWeight: 'bold', color: '#333' },
  date: { fontSize: 12, color: '#666', marginTop: 4 },
  paidDate: { fontSize: 12, color: '#4CAF50', marginTop: 2 },
  feeActions: { alignItems: 'flex-end' },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, marginBottom: 8 },
  statusText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  payButton: { backgroundColor: '#4CAF50', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8 },
  payButtonText: { color: '#fff', fontWeight: '600', fontSize: 14 },
  emptyText: { textAlign: 'center', color: '#666', marginTop: 40 },
  fab: { position: 'absolute', right: 20, bottom: 20, width: 56, height: 56, borderRadius: 28, backgroundColor: '#4CAF50', justifyContent: 'center', alignItems: 'center', elevation: 4 },
  fabText: { fontSize: 28, color: '#fff' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
  modalContent: { backgroundColor: '#fff', borderRadius: 16, padding: 20, maxHeight: '80%' },
  modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 16, textAlign: 'center' },
  label: { fontSize: 16, fontWeight: '600', marginBottom: 8, marginTop: 8 },
  studentList: { maxHeight: 150, borderWidth: 1, borderColor: '#ddd', borderRadius: 8 },
  studentOption: { padding: 12, borderBottomWidth: 1, borderBottomColor: '#eee' },
  selectedStudent: { backgroundColor: '#e3f2fd' },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 12, fontSize: 16, marginBottom: 12 },
  modalButtons: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  cancelButton: { flex: 1, padding: 12, marginRight: 8, backgroundColor: '#ccc', borderRadius: 8, alignItems: 'center' },
  cancelButtonText: { color: '#fff', fontWeight: '600' },
  saveButton: { flex: 1, padding: 12, marginLeft: 8, backgroundColor: '#4CAF50', borderRadius: 8, alignItems: 'center' },
  saveButtonText: { color: '#fff', fontWeight: '600' },
});