import { useApp } from '@/context/AppContext';
import { AttendanceRecord } from '@/types';
import React, { useState } from 'react';
import { Alert, FlatList, Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function AttendanceScreen() {
  const { students, attendance, addAttendance, getAttendanceForStudent } = useApp();
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedStudents, setSelectedStudents] = useState<string[]>([]);

  const getStudentName = (id: string) => {
    const student = students.find(s => s.id === id);
    return student?.name || 'Unknown';
  };

  const handleMarkAttendance = () => {
    if (selectedStudents.length === 0) {
      Alert.alert('Error', 'Please select at least one student');
      return;
    }

    selectedStudents.forEach(studentId => {
      addAttendance({
        studentId,
        date: selectedDate,
        present: true,
        notes: '',
      });
    });

    resetForm();
    Alert.alert('Success', `Attendance marked for ${selectedStudents.length} students`);
  };

  const resetForm = () => {
    setModalVisible(false);
    setSelectedStudents([]);
  };

  const toggleStudent = (id: string) => {
    setSelectedStudents(prev => 
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    );
  };

  const renderAttendanceRecord = ({ item }: { item: AttendanceRecord }) => (
    <View style={styles.card}>
      <View style={styles.cardContent}>
        <View style={styles.studentInfo}>
          <Text style={styles.studentName}>{getStudentName(item.studentId)}</Text>
          <Text style={styles.date}>Date: {item.date}</Text>
          {item.notes ? <Text style={styles.notes}>Notes: {item.notes}</Text> : null}
        </View>
        <View style={[styles.statusBadge, item.present ? styles.presentBadge : styles.absentBadge]}>
          <Text style={styles.statusText}>{item.present ? 'Present' : 'Absent'}</Text>
        </View>
      </View>
    </View>
  );

  // Group attendance by date
  const groupedAttendance = attendance.reduce((acc, record) => {
    if (!acc[record.date]) {
      acc[record.date] = [];
    }
    acc[record.date].push(record);
    return acc;
  }, {} as Record<string, AttendanceRecord[]>);

  const dates = Object.keys(groupedAttendance).sort((a, b) => b.localeCompare(a));

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Attendance</Text>
      <Text style={styles.subtitle}>Track student attendance</Text>

      <FlatList
        data={dates}
        keyExtractor={item => item}
        contentContainerStyle={styles.list}
        renderItem={({ item: date }) => (
          <View>
            <Text style={styles.dateHeader}>{date}</Text>
            {groupedAttendance[date].map(record => (
              <View key={record.id} style={styles.card}>
                <View style={styles.cardContent}>
                  <View style={styles.studentInfo}>
                    <Text style={styles.studentName}>{getStudentName(record.studentId)}</Text>
                  </View>
                  <View style={[styles.statusBadge, record.present ? styles.presentBadge : styles.absentBadge]}>
                    <Text style={styles.statusText}>{record.present ? 'Present' : 'Absent'}</Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}
        ListEmptyComponent={<Text style={styles.emptyText}>No attendance records yet</Text>}
      />

      <TouchableOpacity style={styles.fab} onPress={() => setModalVisible(true)}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Mark Attendance</Text>
            <Text style={styles.dateLabel}>Date: {selectedDate}</Text>
            
            <Text style={styles.label}>Select Students Present</Text>
            <ScrollView style={styles.studentList}>
              {students.filter(s => s.isActive).map(student => (
                <TouchableOpacity
                  key={student.id}
                  style={[styles.studentOption, selectedStudents.includes(student.id) && styles.selectedStudent]}
                  onPress={() => toggleStudent(student.id)}
                >
                  <Text>{student.name}</Text>
                  {selectedStudents.includes(student.id) && <Text>✓</Text>}
                </TouchableOpacity>
              ))}
            </ScrollView>

            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.cancelButton} onPress={resetForm}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveButton} onPress={handleMarkAttendance}>
                <Text style={styles.saveButtonText}>Mark Present</Text>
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
  dateHeader: { fontSize: 16, fontWeight: '600', marginTop: 16, marginBottom: 8, color: '#333' },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 8, elevation: 2 },
  cardContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  studentInfo: { flex: 1 },
  studentName: { fontSize: 16, fontWeight: '600' },
  date: { fontSize: 14, color: '#666', marginTop: 2 },
  notes: { fontSize: 14, color: '#666', marginTop: 2, fontStyle: 'italic' },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  presentBadge: { backgroundColor: '#4CAF50' },
  absentBadge: { backgroundColor: '#f44336' },
  statusText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  emptyText: { textAlign: 'center', color: '#666', marginTop: 40 },
  fab: { position: 'absolute', right: 20, bottom: 20, width: 56, height: 56, borderRadius: 28, backgroundColor: '#9C27B0', justifyContent: 'center', alignItems: 'center', elevation: 4 },
  fabText: { fontSize: 28, color: '#fff' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
  modalContent: { backgroundColor: '#fff', borderRadius: 16, padding: 20, maxHeight: '70%' },
  modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 8, textAlign: 'center' },
  dateLabel: { fontSize: 14, color: '#666', textAlign: 'center', marginBottom: 16 },
  label: { fontSize: 16, fontWeight: '600', marginBottom: 8 },
  studentList: { maxHeight: 250, borderWidth: 1, borderColor: '#ddd', borderRadius: 8, marginBottom: 16 },
  studentOption: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 12, borderBottomWidth: 1, borderBottomColor: '#eee' },
  selectedStudent: { backgroundColor: '#e3f2fd' },
  modalButtons: { flexDirection: 'row', justifyContent: 'space-between' },
  cancelButton: { flex: 1, padding: 12, marginRight: 8, backgroundColor: '#ccc', borderRadius: 8, alignItems: 'center' },
  cancelButtonText: { color: '#fff', fontWeight: '600' },
  saveButton: { flex: 1, padding: 12, marginLeft: 8, backgroundColor: '#9C27B0', borderRadius: 8, alignItems: 'center' },
  saveButtonText: { color: '#fff', fontWeight: '600' },
});