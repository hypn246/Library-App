import {
  Modal,
  Portal,
  Button,
  PaperProvider,
  Searchbar,
} from "react-native-paper";
import { useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  Text,
  TouchableOpacity,
  View
} from "react-native";

import Apis, { authApis, endpoints } from "../utils/Apis";
import CompareMaterials from "../screens/Home/CompareMaterials";

const ModalCompare = ({ lmId}) => {
  const prevId = lmId;
  const [material, setMaterial] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [selectedMaterial, setSelectedMaterial] = useState(null);

  const [visible, setVisible] = useState(false);

  const showModal = () => setVisible(true);
  const hideModal = () => setVisible(false);
  const containerStyle = { flex: 1, backgroundColor: "white", margin: 15, marginTop:20 };

  const handleSearch = async () => {
    console.log(`${endpoints["learningMaterials"]}?q=${searchQuery}`);
    setSearching(true);
    console.log(lmId);
    console.log(prevId);
    try {
      const res = await Apis.get(
        `${endpoints["learningMaterials"]}?q=${searchQuery}`, {
    headers: {
      "Content-Type": "multipart/form-data",
     
    }}
      );
      setSearchResults(res ? res.data.results : []);
    } catch (err) {
      console.error("Search error:", err);
      setSearchResults([]);
    } finally {
      setSearching(false);
    }
  };

  return (
    <>
          <Button mode="contained" onPress={showModal} >
              Compare material
            </Button>  
      <Portal>
        <Modal
          visible={visible}
          onDismiss={hideModal}
          contentContainerStyle={containerStyle}
        >
          <Searchbar
            placeholder="Search material to compare..."
            onChangeText={setSearchQuery}
            value={searchQuery}
            loading={searching}
          />
          {loading && <ActivityIndicator size="large" />}

          {searchResults && (
            <View
              style={{
                borderWidth: 1,
                borderRadius: 6,
                maxHeight: 180,
                marginVertical: 10,
              }}
            >
              <ScrollView>
                {searchResults.map((item) => (
                  <TouchableOpacity
                    key={item.id}
                    onPress={() => setSelectedMaterial(item)}
                  >
                    <Text style={{ padding: 12 }}>
                      "{item.title}" by: "{item.author}"" - {item.publish_year}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}
          {selectedMaterial && (
            <CompareMaterials lmId={lmId} otherLmId={selectedMaterial?.id} />
          )}

          <Button mode="contained" onPress={() => handleSearch(searchQuery)}>
            Search material
          </Button>
        </Modal>
      </Portal>
    </>
  );
};

export default ModalCompare;
