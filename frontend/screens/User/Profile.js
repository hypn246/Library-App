import { useContex, useContext } from "react";
import { Button } from "react-native-paper";
import { MyUserContext } from "../../utils/contexts/MyContext";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Image, Text, View, ScrollView } from "react-native";
import MyStyles from "../../styles/MyStyles";
import Apis, { authApis, endpoints } from "../../utils/Apis";


const Profile = ({ navigation }) => {
    const [user, dispatch] = useContext(MyUserContext);

    const logout = async () => {
        AsyncStorage.removeItem("token");
        dispatch({
            "type": "logout"
        });
    };

    return (
        <ScrollView style={MyStyles.padding}>
            <Text style={MyStyles.title}>WELCOME {user.username}!</Text>

            <View style={{justifyContent: "center", alignItems: "center", padding: 30}}>
                <Image source={{uri: user.avatar}} style={MyStyles.avatar} />
            </View>

            <Button mode="contained-tonal" icon="account" onPress={logout}>Đăng xuất</Button>
        </ScrollView>
    );
}

export default Profile;