import { useEffect, useReducer, useState } from "react";
import {
  ActivityIndicator,
  Image,
  TouchableOpacity,
  View,
} from "react-native";
import { FlatList } from "react-native";
import Apis, { BASE_URL, endpoints } from "../utils/Apis";
import MyStyles from "../styles/MyStyles";
import { List, Searchbar, TextInput, Button, Menu } from "react-native-paper";
import { useNavigation } from "@react-navigation/native";
import { MyUserContext } from "../utils/contexts/MyContext";

const LearningMaterials = ({ major }) => {
  const [learningMaterials, setLearningMaterials] = useState([]);
  const [loading, setLoading] = useState(false);
  const [q, setQ] = useState("");
  const [author, setAuthor] = useState("");
  const [tag, setTag] = useState("");
  const [publishYear, setPublishYear] = useState("");
  const [ordering, setOrdering] = useState("");
  const [menuVisible, setMenuVisible] = useState(false);
  const nav = useNavigation();
    const [next, setNext] = useState("");
    const [user,]=useReducer(MyUserContext)

  const loadLearningMaterials = async (nextPage) => {
    if (loading) return;
    setLoading(true);

    const params = {};
    if (q) params.q = q;
    if (author) params.author = author;
    if (tag) params.tag = tag;
    if (publishYear) params.publish_year = publishYear;
    if (major) params.major = major;
    if (ordering) params.ordering = ordering;

    try {
      let res;

      if (nextPage === undefined) {
        res = await Apis.get(endpoints.learningMaterials, { params });
        setLearningMaterials(res.data.results);
        setNext(res.data.next);
      } else if (!nextPage) {
        return; 
      } else {
        res = await Apis.get(nextPage);
        setLearningMaterials((prev) => [...prev, ...res.data.results]);
        setNext(res.data.next);
      }
    } catch (err) {
      console.error("Loading LM error", err);
    } finally {
      setLoading(false);
    }
  };
  const clearFilters = () => {
    setQ("");
    setAuthor("");
    setTag("");
    setPublishYear("");
    loadLearningMaterials("");
  };

  const loadMore = () => {
    loadLearningMaterials(next);
  };

useEffect(() => {
  const timer = setTimeout(() => {
    loadLearningMaterials();
  }, 1000);

  return () => clearTimeout(timer); 
}, [q, author, tag, publishYear, major, ordering, user]);

  return (
    <>
      <View  style={{ flexDirection: "row", marginVertical: 8, justifyContent:"space-between" }}>
        <View   style={{ flexDirection: "row", marginVertical: 8,alignItems:"center"}}>

        <TextInput 
          placeholder="Search by title..."
          value={q}
          onChangeText={setQ}
        />
          <Button style={{ justifyContent:"center", alignItems:"center"}} mode="contained" onPress={clearFilters}>
            Clear
          </Button>
        </View>
      </View>

      <View style={{ flexDirection: "row", alignItems: "center", marginVertical: 8 }}>
        <TextInput
          placeholder="Author"
          value={author}
          onChangeText={setAuthor}
          style={{ flex: 1, marginRight: 4 }}
          mode="outlined"
        />
        <TextInput
          placeholder="Tag"
          value={tag}
          onChangeText={setTag}
          style={{ flex: 1, marginLeft: 4 }}
          mode="outlined"
        />
      </View>

      <View style={{ flexDirection: "row", alignItems: "center", marginVertical: 8 }}>
        <TextInput
          placeholder="Publish Year"
          value={publishYear}
          onChangeText={setPublishYear}
          keyboardType="numeric"
          style={{ flex: 1, marginHorizontal: 8 }}
          mode="outlined"
        />
      <Menu
        visible={menuVisible}
        onDismiss={() => setMenuVisible(false)}
        anchor={
          <Button mode="outlined" onPress={() => setMenuVisible(true)}>
            {ordering ? `Order: ${ordering.replace("_", " ").toUpperCase()}` : "Order By"}
          </Button>
        }
      >
        <Menu.Item onPress={() => { setOrdering("name_asc"); setMenuVisible(false); }} title="A-Z" />
        <Menu.Item onPress={() => { setOrdering("name_desc"); setMenuVisible(false); }} title="Z-A" />
        <Menu.Item onPress={() => { setOrdering("year_asc"); setMenuVisible(false); }} title="Year Asc" />
        <Menu.Item onPress={() => { setOrdering("year_desc"); setMenuVisible(false); }} title="Year Desc" />
        <Menu.Item onPress={() => { setOrdering("access_asc"); setMenuVisible(false); }} title="Most popular" />
        <Menu.Item onPress={() => { setOrdering("access_desc"); setMenuVisible(false); }} title="Least popular" />
      </Menu>
    </View>

      <FlatList
        ListFooterComponent={loading && <ActivityIndicator size="large" />}
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        data={learningMaterials}
        renderItem={({ item }) => (
          <List.Item
            title={item.title}
            description={item.description}
            left={() => (
              <TouchableOpacity
                onPress={() =>
                  nav.navigate("MaterialDetail", { materialId: item.id })
                }
              >
                <Image
                  source={{ uri: item.thumbnail }}
                  style={MyStyles.avatar}
                />
              </TouchableOpacity>
            )}
          />
        )}
        keyExtractor={(item) => item.id.toString()}
      />
    </>
  );
};

export default LearningMaterials;
