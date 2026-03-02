import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  FlatList,
  Alert,
  TouchableOpacity
} from "react-native";
import { 
   Portal, Dialog,
  Button, 
  Text, 
  Card, 
  Searchbar, 
  ActivityIndicator, 
  Avatar, 
  Badge,
  useTheme,
  Divider
} from "react-native-paper";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { authApis, endpoints } from "../../utils/Apis";

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [next, setNext] = useState(null);
  const theme = useTheme();
  
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadUsers(); 
    }, 800); 

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const loadUsers = async (nextPageUrl = null) => {
    if (loading) return;
    setLoading(true);

    try {
      const token = await AsyncStorage.getItem("token");
      let res;

      if (!nextPageUrl) {
        const params = {};
        if (searchQuery) {
          if (!isNaN(searchQuery)) {
            params.id = searchQuery;
          } else if (searchQuery.includes("@")) {
            params.name = searchQuery;
          } else {
            params.username = searchQuery;
          }
        }
        res = await authApis(token).get(endpoints.adminListUsers, { params });
        setUsers(res.data.results);
      } 
      else {
        res = await authApis(token).get(nextPageUrl);
        setUsers((prev) => [...prev, ...res.data.results]);
      }

      setNext(res.data.next);
    } catch (ex) {
      console.error("Failed to load users", ex);
    } finally {
      setLoading(false);
    }
  };

  const handleTogglePress = (user) => {
    setSelectedUser(user);
    setConfirmVisible(true);
  };

  const toggleUserStatus = async (userId, currentStatus) => {
    const originalUsers = [...users];
    
    setUsers(
      users.map((user) =>
        user.id === userId ? { ...user, is_active: !currentStatus } : user
      )
    );

    try {
      const token = await AsyncStorage.getItem("token");
      await authApis(token).patch(endpoints.adminToggleUserActive(userId));
    } catch (ex) {
      console.error("Failed to toggle user status", ex);


      setUsers(originalUsers);
    }
  };

  const getRoleInfo = (role) => {
    switch (role) {
      case 1: return { label: "Admin", color: theme.colors.error, icon: "shield-account" };
      case 2: return { label: "Librarian", color: theme.colors.primary, icon: "book-account" };
      case 3: return { label: "Student", color: theme.colors.secondary, icon: "account-school" };
      default: return { label: "Unknown", color: "grey", icon: "account-question" };
    }
  };

  const renderItem = ({ item }) => {
    const roleInfo = getRoleInfo(item.role);
    
    return (
      <Card style={{marginVertical:10}}>
        <Card.Title
          title={`${item.first_name} ${item.last_name}`}
          subtitle={`@${item.username}`}
          left={(props) => (
            <Avatar.Icon 
              {...props} 
              icon={roleInfo.icon} 
              style={{ backgroundColor: roleInfo.color }} 
              size={40}
            />
          )}
          right={(props) => (
            <View style={{ marginRight: 16 }}>
              <Badge
                visible={true} 
                style={{ 
                  backgroundColor: item.is_active ? '#4caf50' : '#bdbdbd',
                  color: 'white' 
                }}
                >
                {item.is_active ? "Active" : "Inactive"}
              </Badge>
            </View>
          )}
        />
        <Card.Content>
          <Text variant="bodyMedium" style={{color: 'gray'}}>Email: {item.email}</Text>
          <Text variant="labelSmall" style={{marginTop: 4, color: roleInfo.color}}>
             ROLE: {roleInfo.label.toUpperCase()}
          </Text>
        </Card.Content>
        
        <Divider style={{marginVertical: 10}} />
        
        <Card.Actions>
          <Button 
            mode={item.is_active ? "outlined" : "contained"}
            onPress={() => handleTogglePress(item)}
            textColor={item.is_active ? theme.colors.error : "white"}
            buttonColor={item.is_active ? "white" : theme.colors.primary}
            style={{ borderColor: theme.colors.error }}
          >
            {item.is_active ? "Deactivate User" : "Activate User"}
          </Button>
        </Card.Actions>
      </Card>
    );
  };

  return (
    <View style={[ { flex: 1, backgroundColor: '#f5f5f5' }]}>
      <View style={{ padding: 16, backgroundColor: 'white', elevation: 2 }}>
        <Text variant="headlineMedium" style={{ fontWeight: 'bold'}}>
          User Management
        </Text>
        <Searchbar
          placeholder="Search ID, Name, Username..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          loading={loading && users.length === 0}
        />
      </View>

      <FlatList
        data={users}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        onEndReached={() => {
          if (next && !loading) loadUsers(next);
        }}
        onEndReachedThreshold={0.5}
        ListFooterComponent={
            loading && users.length > 0 ? (
                <View style={{ padding: 20 }}>
                    <ActivityIndicator animating={true} /> 
                </View>
            ) : <View style={{ height: 50 }} />
        }
        ListEmptyComponent={
            !loading && (
                <View style={{ alignItems: 'center', marginTop: 50 }}>
                    <Text>No users found.</Text>
                </View>
            )
        }
      />
      <Portal>
  <Dialog
    visible={confirmVisible}
    onDismiss={() => setConfirmVisible(false)}
  >
    <Dialog.Title>
      Confirm {selectedUser?.is_active ? "Deactivate" : "Activate"}
    </Dialog.Title>

    <Dialog.Content>
      <Text>
        Are you sure you want to{" "}
        {selectedUser?.is_active ? "deactivate" : "activate"} account{" "}
        <Text style={{ fontWeight: "bold" }}>
          @{selectedUser?.username}
        </Text>
        ?
      </Text>
    </Dialog.Content>

    <Dialog.Actions>
      <Button onPress={() => setConfirmVisible(false)}>
        Cancel
      </Button>

      <Button
        mode="contained"
        buttonColor={
          selectedUser?.is_active
            ? theme.colors.error
            : theme.colors.primary
        }
        onPress={() => {
          setConfirmVisible(false);
          toggleUserStatus(
            selectedUser.id,
            selectedUser.is_active
          );
        }}
      >
        Yes, Confirm
      </Button>
    </Dialog.Actions>
  </Dialog>
</Portal>
    </View>
  );
};

export default UserManagement;