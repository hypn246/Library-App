import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, Button, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authApis, endpoints } from '../../utils/Apis';
import MyStyles from '../../styles/MyStyles';

const BorrowItem = ({item, onReturn}) => (
  <View style={{padding: 10, borderBottomWidth: 1}}>
    <Text style={{fontWeight: 'bold'}}>{item.material?.title}</Text>
    <Text>Return date: {item.date_return}</Text>
    <View style={{marginTop: 8}}>
      <Button title="Return" onPress={() => onReturn(item.id)} />
    </View>
  </View>
);

const Borrows = ({navigation}) => {
  const [borrows, setBorrows] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadBorrows();
  }, []);

  const loadBorrows = async () => {
    setLoading(true);
    try {
      const token = await AsyncStorage.getItem('token');
      const res = await authApis(token).get(endpoints['borrows']);
      setBorrows(res.data);
    } catch (ex) {
      console.error(ex);
      Alert.alert('Error', 'Failed to load borrows');
    } finally {
      setLoading(false);
    }
  };

  const returnBorrow = async (id) => {
    try {
      const token = await AsyncStorage.getItem('token');
      await authApis(token).post(endpoints.borrowReturn(id));
      Alert.alert('Returned', 'Material returned successfully');
      setBorrows(borrows.filter(b => b.id !== id));
    } catch (ex) {
      console.error(ex);
      Alert.alert('Error', 'Failed to return material');
    }
  };

  return (
    <View style={MyStyles.padding}>
      <Text style={MyStyles.title}>Your Borrowed Materials</Text>

      <FlatList
        data={borrows}
        keyExtractor={(item) => String(item.id)}
        renderItem={({item}) => <BorrowItem item={item} onReturn={returnBorrow} />}
        ListEmptyComponent={() => <Text>{loading ? 'Loading...' : 'No borrowed materials'}</Text>}
      />
    </View>
  );
};

export default Borrows;
