import { ScrollView, Text, View } from "react-native";
import MyStyles from "../../styles/MyStyles";
import { useContext, useEffect, useState } from "react";
import { useNavigation } from "@react-navigation/native";
import { Button, HelperText, TextInput } from "react-native-paper";
import Apis, { authApis, endpoints } from "../../utils/Apis";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { MyUserContext } from "../../utils/contexts/MyContext";
import { ENV } from "../../env";

const Login = ({ route }) => {
  const info = [
    {
      title: "Tên đăng nhập",
      field: "username",
      icon: "account",
    },
    {
      title: "Mật khẩu",
      field: "password",
      icon: "eye",
      secureTextEntry: true,
    },
  ];

  const [user, setUser] = useState({});
  const [err, setErr] = useState(false);
  const [loading, setLoading] = useState(false);
  const nav = useNavigation();
  const [, dispatch] = useContext(MyUserContext);

  const validate = () => {
    return true;
  };

  const login = async () => {
    setErr(true);
    if (validate() === true) {
      try {
        setLoading(true);
        const res = await Apis.post(
          endpoints["login"],
          {
            ...user,
            grant_type: "password",
            client_id: ENV.CLIENT_ID,
            client_secret: ENV.CLIENT_SECRET,
          },
          {
            headers: {
              "Content-Type": "application/x-www-form-urlencoded",
            },
          }
        );

        AsyncStorage.setItem("token", res.data.access_token);
        let userRes = await authApis(res.data.access_token).get(
          endpoints["current_user"]
        );

        dispatch({
          type: "login",
          payload: userRes.data,
        });
        console.log("LOGIN PAYLOAD (current_user):", userRes);
        console.log("LOGIN PAYLOAD (current_user):", userRes.data);

        const next = route.params?.next;
        if (next) nav.navigate(next);
      } catch (ex) {
        console.error(ex);
        setErr(true);
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <View style={MyStyles.padding}>
      <Text style={MyStyles.title}>USER LOGIN</Text>
      <ScrollView>

        {info.map((i) => (
          <TextInput
            key={i.field}
            style={MyStyles.margin}
            value={user[i.field]}
            onChangeText={(t) => setUser({ ...user, [i.field]: t })}
            label={i.title}
            secureTextEntry={i.secureTextEntry}
            right={<TextInput.Icon icon={i.icon} />}
          />
        ))}

        <Button
          loading={loading}
          disabled={loading}
          style={MyStyles.margin}
          icon="login"
          mode="contained"
          onPress={login}
        >
          Đăng nhập
        </Button>
      </ScrollView>
    </View>
  );
};

export default Login;
