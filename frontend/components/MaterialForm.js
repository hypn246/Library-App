import React, { useEffect, useState } from "react";
import { View, Text, ScrollView, Image } from "react-native";
import { Button, TextInput, Menu, Chip, Appbar, Switch, Icon } from "react-native-paper";
import * as ImagePicker from "expo-image-picker";
import AsyncStorage from "@react-native-async-storage/async-storage";
import MyStyles from "../styles/MyStyles";
import { authApis, endpoints } from "../utils/Apis";

let DocumentPicker = null;
try {
  DocumentPicker = require("expo-document-picker");
} catch (e) {
  console.warn("expo-document-picker not available");
}

const MaterialForm = ({ material, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    author: "",
    publish_year: "",
    genre: "2",
    major: "",
    subject: [], 
    is_premium: false,
    price: "",
    thumbnail: null,
    file_uploads: [],
    existingFiles: [],
  });
  const [thumbnail, setThumbnail]=useState("")
  const [files, setFiles] = useState([]);
  const [majors, setMajors] = useState([]);
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showGenreMenu, setShowGenreMenu] = useState(false);
  const [showMajorMenu, setShowMajorMenu] = useState(false);
  const [showTagMenu, setShowTagMenu] = useState(false);

  const genres = [
    { value: "1", label: "Physical" },
    { value: "2", label: "Digital" },
    { value: "3", label: "DVD" },
    { value: "4", label: "Audio" },
  ];
  let defaultThumbnail
  material?defaultThumbnail=material.thumbnail:null
  useEffect(() => {
    loadOptions();
      if (material) {
        setFormData({
          title: material.title || "",
          description: material.description || "",
          author: material.author || "",
          publish_year: material.publish_year?.toString() || "",
          genre: material.genre?.toString() || "",
          major: material.major?.id?.toString() || '',
          subject: material.subject?.map((t) => t.id.toString()) || [],
          is_premium: material.is_premium || false,
          price: material.price?.toString() || '',
          thumbnail: material.thumbnail ?  defaultThumbnail : null,
          file_uploads: material.files || [],
        });
      }
  }, [material]);

  const loadOptions = async () => {
    try {
      const token = await AsyncStorage.getItem("token");
      const [majorsRes, tagsRes] = await Promise.all([
        authApis(token).get(endpoints["majors"]),
        authApis(token).get(endpoints["tags"]),
      ]);
      setMajors(majorsRes.data || []);
      setTags(tagsRes.data  || []);
    } catch (ex) {
      console.error("Failed to load options", ex);
    }
  };

const pickImage = async () => {
  try{
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") return;

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaType,
      quality: 1,
    });

    if (!result.canceled) {
      const asset = result.assets[0];
      console.log(result.assets[0])

      setThumbnail(asset);

      setFormData(prev => ({
  ...prev,
  thumbnail: {
    uri: asset.uri,
    name: asset.fileName ?? "thumbnail.png",
    type: asset.mimeType ?? "image/png",
  },
}));
    }
  }catch(err){
    console.error(err)
  }
};


 const pickFiles = async () => {
  try {
    const result = await DocumentPicker.getDocumentAsync({
      type: "*/*",
      multiple: true,
    });

    if (!result.canceled) {
      const pickedFiles = result.assets.map(f => ({
        uri: f.uri,
        name: f.name,
        type: f.mimeType,
      }));

      console.log("Picked files:", pickedFiles);

      setFormData(prev => ({
        ...prev,
        file_uploads: [...prev.file_uploads, ...pickedFiles],
      }));
    }
    
  } catch (ex) {
    console.error("File picker error", ex);
  }
};

  const removeFile = (index) => {
    const newFiles = formData.file_uploads.filter((_, i) => i !== index);
    setFormData({ ...formData, file_uploads: newFiles });
  };
const handleSubmit = async () => {
  setLoading(true);
  try {
    const data = new FormData();
    data.append("title", formData.title);
    data.append("description", formData.description);
    data.append("author", formData.author);
    data.append("publish_year", formData.publish_year);
    data.append("genre", formData.genre);
    data.append("is_premium", formData.is_premium ? "true" : "false");

    if (formData.price) {
      data.append("price", formData.price);
    }

    if (formData.major) {
      data.append("major_id", formData.major);
    }

    formData.subject.forEach((id) => {
      data.append("subject_ids", id);
    });


    if (formData.thumbnail && formData.thumbnail.uri) {
      data.append("thumbnail", formData.thumbnail);
    }

    if(files){
      formData.file_uploads.forEach((f) => {
        data.append("file_uploads", f)
      });
    }

    onSave(data)
    onCancel()
  } catch (e) {
    console.error(e);
  } finally {
    setLoading(false);
  }
};


  const selectedGenre = genres.find((g) => g.value === formData.genre);
  const selectedMajor = majors.find((m) => m.id.toString() === formData.major);
  const selectedTags = tags.filter((t) =>
    formData.subject.includes(t.id.toString())
  );

  return (
    <ScrollView style={MyStyles.padding}>
      <Appbar.BackAction onPress={onCancel} style={{ marginBottom: 16 }} />
      <Text style={MyStyles.title}>
        {material ? "Edit Material" : "Add Material"}
      </Text>

      <TextInput
        label="Title"
        value={formData.title}
        onChangeText={(text) => setFormData({ ...formData, title: text })}
        style={{ marginBottom: 8 }}
      />

      <TextInput
        label="Description"
        value={formData.description}
        onChangeText={(text) => setFormData({ ...formData, description: text })}
        multiline
        numberOfLines={3}
        style={{ marginBottom: 8 }}
      />

      <TextInput
        label="Author"
        value={formData.author}
        onChangeText={(text) => setFormData({ ...formData, author: text })}
        style={{ marginBottom: 8 }}
      />

      <TextInput
        label="Publish Year"
        value={formData.publish_year}
        onChangeText={(text) =>
          setFormData({ ...formData, publish_year: text })
        }
        keyboardType="numeric"
        style={{ marginBottom: 8 }}
      />

      <Menu
        visible={showGenreMenu}
        onDismiss={() => setShowGenreMenu(false)}
        anchor={
          <TextInput
            label="Genre"
            value={selectedGenre?.label || ""}
            editable={false}
            right={
              <TextInput.Icon
                icon="chevron-down"
                onPress={() => setShowGenreMenu(true)}
              />
            }
            onPressIn={() => setShowGenreMenu(true)}
            style={{ marginBottom: 8 }}
          />
        }
      >
        {genres.map((genre) => (
          <Menu.Item
            key={genre.value}
            onPress={() => {
              setFormData({ ...formData, genre: genre.value });
              setShowGenreMenu(false);
            }}
            title={genre.label}
          />
        ))}
      </Menu>

      <Menu
        visible={showMajorMenu}
        onDismiss={() => setShowMajorMenu(false)}
        anchor={
          <TextInput
            label="Major"
            value={selectedMajor?.name || ""}
            editable={false}
            right={
              <TextInput.Icon
                icon="chevron-down"
                onPress={() => setShowMajorMenu(true)}
              />
            }
            onPressIn={() => setShowMajorMenu(true)}
            style={{ marginBottom: 8 }}
          />
        }
      >
        {majors.map((major) => (
          <Menu.Item
            key={major.id}
            title={major.name}
            onPress={() => {
              setFormData({ ...formData, major: major.id.toString() });
              setShowMajorMenu(false);
            }}
          />
        ))}
      </Menu>

      <Menu
        visible={showTagMenu}
        onDismiss={() => setShowTagMenu(false)}
        anchor={
          <TextInput
            label="Tags (subjects)"
            value={selectedTags.map((t) => t.name).join(", ")}
            editable={false}
            right={
              <TextInput.Icon
                icon="chevron-down"
                onPress={() => setShowTagMenu(true)}
              />
            }
            onPressIn={() => setShowTagMenu(true)}
            style={{ marginBottom: 8 }}
          />
        }
      >
        {tags.map((tag) => (
          <Menu.Item
            key={tag.id}
            title={tag.name}
            onPress={() => {
              const tagId = tag.id.toString();
              setFormData((prev) => ({
                ...prev,
                subject: prev.subject.includes(tagId)
                  ? prev.subject.filter((id) => id !== tagId)
                  : [...prev.subject, tagId],
              }));
              setShowTagMenu(false);
            }}
          />
        ))}
      </Menu>

      <View
        style={{ flexDirection: "row", alignItems: "center", marginBottom: 8 }}
      >
        <Text>Premium: </Text>
        <Switch
          value={formData.is_premium}
          onValueChange={(value) => setFormData({ ...formData, is_premium: value })}
        />
      </View>

      {formData.is_premium && (
        <TextInput
          label="Price"
          value={formData.price}
          onChangeText={(text) => setFormData({ ...formData, price: text })}
          keyboardType="numeric"
          style={{ marginBottom: 8 }}
        />
      )}

      <Button mode="outlined" onPress={pickImage} style={{ marginBottom: 8 }}>
        {formData.thumbnail ? "Change Thumbnail" : "Pick Thumbnail"}
      </Button>

      {formData.thumbnail && (
        <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 8 }}>
          <Icon name="image" size={20} style={{ marginRight: 8 }} />
          {!thumbnail&&defaultThumbnail?
          <Image
            source={{ uri: defaultThumbnail}}
            style={MyStyles.avatar}
          />:<Image
            source={{ uri: thumbnail?.uri  }}
            style={MyStyles.avatar}
          />}
        </View>
      )}

      <Button mode="outlined" onPress={pickFiles} style={{ marginBottom: 8 }}>
        Add Files
      </Button>

      {formData.file_uploads?.map((file, index) => (
        <View
          key={`new-${index}`}
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginBottom: 4,
          }}
        >
          <Icon name="file" size={20} style={{ marginRight: 8 }} />
          <Text style={{ flex: 1 }}>{file.name || `File ${index + 1}`}</Text>
          <Button onPress={() => removeFile(index)} textColor="red">
            Remove
          </Button>
        </View>
      ))}

      <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
        <Button mode="outlined" onPress={onCancel}>
          Cancel
        </Button>
        <Button
          mode="contained"
          onPress={handleSubmit}
          loading={loading}
          disabled={loading}
        >
          {material ? "Update" : "Create"}
        </Button>
      </View>
    </ScrollView>
  );
};

export default MaterialForm;
