import React, { useEffect } from 'react';
import Homepage from "./screens/Home/Homepage";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import MaterialDetail from "./screens/Home/MaterialDetail";
import { NavigationContainer } from "@react-navigation/native";
import Register from "./screens/User/Register";
import Login from "./screens/User/Login";
import { Icon, Provider as PaperProvider } from "react-native-paper";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { MyUserContext, USER_ROLES } from "./utils/contexts/MyContext";
import { useContext, useReducer } from "react";
import MyUserReducer from "./utils/reducers/MyUserReducer";
import Profile from "./screens/User/Profile";
import LibrarianStats from "./screens/Librarian/Stats";
import AdminPanel from "./screens/Admin/AdminPanel";
import ManageMaterials from "./screens/Librarian/ManageMaterials";
import UserManagement from "./screens/Admin/UserManagement";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authApis, endpoints } from './utils/Apis';
import Receipt from './screens/Home/Receipt';
import SystemAdmin from './screens/Admin/SystemAdmin';

const Stack = createNativeStackNavigator();
const StackNavigator = () => {
  
  return (
    <Stack.Navigator screenOptions={{headerShown: false}}>
      <Stack.Screen name="Homepage" component={Homepage} options={{title:"Home"}}/>
      <Stack.Screen name="MaterialDetail" component={MaterialDetail} options={{title: "Material's detail"}} />
      <Stack.Screen name="Borrows" component={require('./screens/User/Borrows').default} options={{title: "Your Borrows"}} />
    </Stack.Navigator>
  );
}

const Tab = createBottomTabNavigator();
const TabNavigator = () => {
  const [user, ] = useContext(MyUserContext);
  const role = Number(user?.role);
  
  return (
    <Tab.Navigator>
      <Tab.Screen name="Home" component={StackNavigator} options={{tabBarIcon: () => <Icon color="blue" source="home" size={30} />}} />
      {user === null && (
        <>
          <Tab.Screen name="Register" component={Register} options={{title: "Register", tabBarIcon: () => <Icon color="blue" source="account" size={30} />}} />
          <Tab.Screen name="Login" component={Login} options={{title: "Login", tabBarIcon: () => <Icon color="blue" source="login" size={30} />}} />
        </>
      )}
  

      {user !== null && (
        <>
          {(role === 1 || role === 2) && (
            <Tab.Screen name="Manage" component={ManageMaterials} options={{title: "Manage", tabBarIcon: () => <Icon color="blue" source="pencil" size={30} />}} />
          )}

          {role === 1 && (
            <>
              <Tab.Screen name="Users" component={UserManagement} options={{title: "Users", tabBarIcon: () => <Icon color="blue" source="account-group" size={30} />}} />
              <Tab.Screen name="Admin" component={AdminPanel} options={{title: "Admin", tabBarIcon: () => <Icon color="blue" source="shield-account" size={30} />}} />
            </>
          )}

          {role === 2 && (
            <Tab.Screen name="Stats" component={LibrarianStats} options={{title: "Stats", tabBarIcon: () => <Icon color="blue" source="chart-bar" size={30} />}} />
          )}
        

        <Tab.Screen name="Reciept" component={Receipt} options={{title: "Receipt", tabBarIcon: () => <Icon color="blue" source="receipt" size={30} />}} />
        <Tab.Screen name="Profile" component={Profile} options={{title: "Profile", tabBarIcon: () => <Icon color="blue" source="account" size={30} />}} />
        </>
      )}

    </Tab.Navigator>
  );
}

const App = () => {
  const [user, dispatch] = useReducer(MyUserReducer, null);

  useEffect(() => {
    const restoreLogin = async () => {
      try {
        const token = await AsyncStorage.getItem('token');
        if (token) {
          const userRes = await authApis(token).get(endpoints.current_user);
          dispatch({
            type: "login",
            payload: userRes.data,
          });
        }
      } catch (ex) {
        console.error('Failed to restore login:', ex);
        await AsyncStorage.removeItem('token');
      }
    };

    restoreLogin();
  }, []);

  return (
    <MyUserContext.Provider value={[user, dispatch]}>
      <PaperProvider>
         <NavigationContainer>
        <TabNavigator />
    </NavigationContainer>
      </PaperProvider>
   
    </MyUserContext.Provider>
  );
}

export default App;