import React, { useEffect, useState } from 'react';
import { View, ScrollView, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { 
  Text, 
  ActivityIndicator, 
  Card, 
  Title, 
  Paragraph, 
  DataTable, 
  SegmentedButtons, 
  useTheme,
  Divider,
} from 'react-native-paper';
import { authApis, endpoints } from '../../utils/Apis';
import MyStyles from '../../styles/MyStyles';
import LibrarianCharts from './LibrarianCharts';

const LibrarianStats = () => {
  const [period, setPeriod] = useState('month');
  const [topN, setTopN] = useState('10'); 
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const theme = useTheme();

  useEffect(() => {
    loadStats();
  }, [period, topN]);

  const loadStats = async () => {
    setLoading(true);
    try {
      const token = await AsyncStorage.getItem('token');
      const res = await authApis(token).get(endpoints.stats, { 
        params: { period, top: parseInt(topN) } 
      });
      setData(res.data);
    } catch (ex) {
      console.error('Failed to load stats', ex);
      Alert.alert("Error", "Could not load statistics.");
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  const renderTable = (title, items, isMaterial = false) => (
    <Card style={{ marginVertical: 10 }}>
      <Card.Title title={title} />
      <DataTable>
        <DataTable.Header>
          <DataTable.Title style={{ flex: 3 }}>{isMaterial ? 'Title' : 'Period'}</DataTable.Title>
          <DataTable.Title numeric>Count</DataTable.Title>
        </DataTable.Header>

        {items && items.length > 0 ? (
          items.map((item, index) => (
            <DataTable.Row key={index}>
              <DataTable.Cell style={{ flex: 3 }}>
                {isMaterial ? (item.title || 'Unknown') : item.period}
              </DataTable.Cell>
              <DataTable.Cell numeric>{item.count}</DataTable.Cell>
            </DataTable.Row>
          ))
        ) : (
          <View style={{ padding: 15 }}>
            <Text>No data available.</Text>
          </View>
        )}
      </DataTable>
    </Card>
  );

  return (
    <ScrollView style={[MyStyles.padding, { backgroundColor: '#f4f4f4' }]}>
      <View style={{ marginBottom: 15 }}>
        <Title style={{ fontSize: 24, fontWeight: 'bold' }}>Librarian Analytics</Title>
        <Paragraph>Track access traffic and borrowing trends.</Paragraph>
      </View>

      <Card style={{ marginBottom: 20 }}>
        <Card.Content>
          <Text style={{ marginBottom: 8, fontWeight: 'bold' }}>Time Period</Text>
          <SegmentedButtons
            value={period}
            onValueChange={setPeriod}
            buttons={[
              { value: 'month', label: 'Month' },
              { value: 'quarter', label: 'Quarter' },
              { value: 'year', label: 'Year' },
            ]}
            style={{ marginBottom: 16 }}
          />

          <Text style={{ marginBottom: 8, fontWeight: 'bold' }}>Items to Show (Top N)</Text>
          <SegmentedButtons
            value={topN}
            onValueChange={setTopN}
            buttons={[
              { value: '5', label: 'Top 5' },
              { value: '10', label: 'Top 10' },
              { value: '20', label: 'Top 20' },
            ]}
          />
        </Card.Content>
      </Card>

      {loading && (
        <View style={{ padding: 20, alignItems: 'center' }}>
          <ActivityIndicator animating={true} size="large" />
          <Text style={{ marginTop: 10 }}>Analyzing data...</Text>
        </View>
      )}

      {!loading && data && (
        <View style={{ paddingBottom: 40 }}>
          <LibrarianCharts data={data} period={period} />

          <Divider style={{ marginVertical: 15 }} />

          <Title style={{ marginTop: 10 }}>Detailed Reports</Title>
          
          {renderTable("Access Counts (Traffic)", data.access.counts)}
          {renderTable("Top Accessed Materials", data.access.top_materials, true)}

          {renderTable("Borrow Counts (Activity)", data.borrow.counts)}
          {renderTable("Top Borrowed Materials", data.borrow.top_materials, true)}
        </View>
      )}

      {!loading && !data && (
        <Text style={{ textAlign: 'center', marginTop: 20 }}>
          Select filters to view data.
        </Text>
      )}
    </ScrollView>
  );
};

export default LibrarianStats;