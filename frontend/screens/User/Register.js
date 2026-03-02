import { Image, ScrollView, Text, TouchableOpacity, View } from "react-native";
import MyStyles from "../../styles/MyStyles";
import { Button, HelperText, RadioButton, TextInput } from "react-native-paper";
import * as ImagePicker from 'expo-image-picker';
import { useState } from "react";
import Apis, { endpoints } from "../../utils/Apis";
import { useNavigation } from "@react-navigation/native";

const Register = () => {
    const info = [{
        title: "First name",
        field: "first_name",
        icon: "text"
    }, {
        title: "Last name",
        field: "last_name",
        icon: "text"
    }, {
        title: "Username",
        field: "username",
        icon: "account"
    }, {
        title: "Password",
        field: "password",
        icon: "eye",
        secureTextEntry: true
    }, {
        title: "Password confirm",
        field: "confirm",
        icon: "eye",
        secureTextEntry: true
    }];

    const [user, setUser] = useState({});
    const [uri, setUri] = useState();
    const [err, setErr] = useState(false);
    const [missing, setMissing] = useState(false);
    const [error, setError] = useState();
    const [loading, setLoading] = useState(false);
    const nav = useNavigation();

    const pickImage = async () => {
        let { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (status !== 'granted') {
            alert("Permissions denied!");
        } else {
            const result = await ImagePicker.launchImageLibraryAsync();
            console.log(result.assets[0])
            if (!result.canceled) {
                setUri(result.assets[0].uri)
                setUser({...user, "avatar": result.assets[0]})
            }
        }
    }

    const validate = () => {
        if (!user.password || user.password !== user.confirm) {
            setErr(true)
            return false;
        }
        if (!user.username) {
            setMissing(true)
            return false;
        }

        setErr(false);
        return true;
    }

    const register = async () => {
        if (validate() === true) {
                try {
                    setLoading(true);
                    let form = new FormData();
                    for (let key in user)
                        if (key === 'avatar') {
                            form.append(key, {
                                uri: user.avatar.uri,
                                name: user.avatar.fileName || 'avatar.png',
                                type: user.avatar.mimeType || 'image/png',
                            });
                        }else
                            form.append(key, user[key]);
                    console.log(user);
                    
                    let res = await Apis.post(endpoints['register'], form, {
                    headers: {
                        'Content-Type': 'multipart/form-data'
                    }
                });
                            
                    if (res.status === 201) {
                        nav.navigate("Login");
                    } 
                } catch (ex) {
                     console.error(ex);
                } finally {
                    setLoading(false);
                }
        }
    }

    return (
        <>
        <ScrollView style={MyStyles.padding}>
            <Text style={MyStyles.title}>ĐĂNG KÝ NGƯỜI DÙNG</Text>
            <View>
                <HelperText type="error" visible={missing}>
                    Missing field
                </HelperText>
                <HelperText type="error" visible={err}>
                    Unmatch password
                </HelperText>
                
                {info.map(i => <TextInput key={i.field} style={MyStyles.margin} value={user[i.field]} onChangeText={(t) => setUser({...user, [i.field]: t})}
                                    label={i.title}
                                    secureTextEntry={i.secureTextEntry}
                                    right={<TextInput.Icon icon={i.icon} />}
                                    />)}

                <View key="role" style={{ marginVertical: 10 }}>
                    <Text style={{ marginBottom: 5 }}>Role</Text>
                    <RadioButton.Group
                    onValueChange={value => setUser({ ...user, role: value })}
                    value={user["role"]}
                    >
                    <RadioButton.Item label="User" value="3" />
                    <RadioButton.Item label="Librarian" value="2" />
                    </RadioButton.Group>
                </View>

                <Button mode="contained-tonal" style={MyStyles.margin} onPress={pickImage}>
                    <Text>Choose an avatar image...</Text>
                </Button>    
                {user.avatar && <Image  source={{uri: user.avatar.uri}} width={250} style={[MyStyles.avatar, MyStyles.margin]} />}



            </View>
        </ScrollView>
        <HelperText type="error" visible={err}>
            {error}
        </HelperText>
        <Button loading={loading} disabled={loading} style={MyStyles.margin} icon="account" mode="contained" onPress={register}>
        Đăng ký
        </Button>
    </>
    );
}

export default Register;