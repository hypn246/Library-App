import { useEffect, useState } from 'react';
import { ScrollView, View, Alert, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { 
  Text, 
  Button, 
  ActivityIndicator, 
  Card, 
  Title, 
  Paragraph, 
  DataTable, 
  Divider, 
  useTheme
} from 'react-native-paper';
import { authApis, BASE_URL, endpoints } from '../../utils/Apis';
import MyStyles from '../../styles/MyStyles';
import AdminCharts from './AdminCharts'; 
import { Linking } from 'react-native';
import SystemAdmin from './SystemAdmin';
import WebView from 'react-native-webview';


const AdminPanel = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [screen, setScreen] = useState("stat");
  const theme = useTheme();

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    setLoading(true);
    try {
      const token = await AsyncStorage.getItem('token');
      const res = await authApis(token).get(endpoints.adminStats);
      setStats(res.data);
    } catch (ex) {
      console.error('Failed to load admin stats', ex);
      Alert.alert("Error", "Could not load system report.");
      setStats(null);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator animating={true} size="large" />
        <Text style={{ marginTop: 10 }}>Gathering system reports...</Text>
      </View>
    );
  }

  if (Platform.OS === "web" && screen === "system") {
    Linking.openURL(`${BASE_URL}admin/`);
    return null;
  }

  if (screen === "system") {
    return (
      <ScrollView>
        <Button mode="contained" onPress={() => setScreen("panel")}>
          Back
        </Button>

        <WebView
          source={{ uri: `${BASE_URL}admin/` }}
          startInLoadingState
          sharedCookiesEnabled
          thirdPartyCookiesEnabled
          style={{ flex: 1 }}
        />
      </ScrollView>
    );
  }

  return (
    <ScrollView style={[MyStyles.padding, { backgroundColor: '#f4f4f4' }]}>
      <View style={{ marginBottom: 20 }}>
        <Title style={{ fontSize: 28, fontWeight: 'bold' }}>Admin Dashboard</Title>
        <Button mode='outlined'style={{ marginVertical: 10 }}
        onPress={() => setScreen("system")}
        >System</Button>
        <Paragraph>Manage users and view system analytics.</Paragraph>
      </View>

      <Button 
        icon="refresh" 
        mode="contained" 
        onPress={loadStats} 
        style={{ marginBottom: 20 }}
      >
        Refresh Data
      </Button>

      {!stats ? (
        <Card>
          <Card.Content>
            <Text>No statistics available at the moment.</Text>
          </Card.Content>
        </Card>
      ) : (
        <>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 }}>
            <Card style={{ width: '48%' }}>
              <Card.Content>
                <Title>{stats.total_materials}</Title>
                <Paragraph>Total Materials</Paragraph>
              </Card.Content>
            </Card>
            <Card style={{ width: '48%' }}>
              <Card.Content>
                <Title>${stats.revenue.total}</Title>
                <Paragraph>Total Revenue</Paragraph>
              </Card.Content>
            </Card>
          </View>

          <AdminCharts stats={stats} />

          <Card style={{ marginVertical: 10 }}>
            <Card.Title title="Usage Details by Major" />
            <DataTable>
              <DataTable.Header>
                <DataTable.Title>Major</DataTable.Title>
                <DataTable.Title numeric>Access</DataTable.Title>
                <DataTable.Title numeric>Borrows</DataTable.Title>
              </DataTable.Header>

              {stats.usage_by_major.length === 0 ? (
                <View style={{ padding: 10 }}>
                    <Text>No usage data found.</Text>
                </View>
              ) : (
                stats.usage_by_major.map((u, idx) => (
                  <DataTable.Row key={idx}>
                    <DataTable.Cell>{u.name}</DataTable.Cell>
                    <DataTable.Cell numeric>{u.access_count}</DataTable.Cell>
                    <DataTable.Cell numeric>{u.borrow_count}</DataTable.Cell>
                  </DataTable.Row>
                ))
              )}
            </DataTable>
          </Card>

           <Card style={{ marginVertical: 10, marginBottom: 40 }}>
            <Card.Title title="Materials Inventory" />
            <Card.Content>
                {stats.by_major.map((m, idx) => (
                    <View key={idx}>
                        <View style={{flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8}}>
                            <Text>{m.name}</Text>
                            <Text style={{fontWeight: 'bold'}}>{m.count}</Text>
                        </View>
                        <Divider />
                    </View>
                ))}
            </Card.Content>
          </Card>
        </>
      )}
    </ScrollView>
  );
};

export default AdminPanel;