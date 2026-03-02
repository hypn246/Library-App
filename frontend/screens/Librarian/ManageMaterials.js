import React, { useEffect, useState, useContext } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import {
  Button,
  Card,
  FAB,
  Dialog,
  Portal,
  Paragraph,
  Searchbar,
} from "react-native-paper";

import { MyUserContext } from "../../utils/contexts/MyContext";
import MyStyles from "../../styles/MyStyles";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { authApis, endpoints } from "../../utils/Apis";
import MaterialForm from "../../components/MaterialForm";

const ManageMaterials = () => {
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState(null);
  const [user,] = useContext(MyUserContext);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [next, setNext] = useState("");

  const loadMaterials = async (nextPage) => {
    if (loading) return;
    setLoading(true);

    const params = {};
    if (searchQuery) params.q = searchQuery;

    try {
      const token = await AsyncStorage.getItem("token");
      let res;

      if (nextPage === undefined) {
        res = await authApis(token).get(endpoints.learningMaterials, {
          params,
        });
        setMaterials(res.data.results || []);
        setNext(res.data.next);
      } else if (!nextPage) {
        return; 
      } else {

        res = await authApis(token).get(nextPage);
        setMaterials((prev) => [...prev, ...res.data.results]);
        setNext(res.data.next);
      }
    } catch (ex) {
      console.error("Failed to load materials", ex);
    } finally {
      setLoading(false);
    }
  };

  const loadMore = () => {
    loadMaterials(next);
  };

useEffect(() => {
  const timer = setTimeout(() => {
    loadMaterials();
  }, 1000);
  return () => clearTimeout(timer);
}, [searchQuery]);

const handleSave = async (formData) => {
    try {
      const token = await AsyncStorage.getItem("token");

      let res;
      try {
        if (editingMaterial) {
          res = await authApis(token).patch(
            `${endpoints.learningMaterials}${editingMaterial.id}/`,
            formData, {
            headers: {"Content-Type": "multipart/form-data",}
          });
        } else {
        res = await authApis(token).post(endpoints.learningMaterials, formData, {
          headers: {
            "Content-Type": "multipart/form-data",
          
          }});
        }
        console.log(res)
      } catch (error) {
        console.log(error);
      }

      setShowForm(false);
      setEditingMaterial(null);
      loadMaterials();
    } catch (ex) {
      console.error("Failed to save material", ex);
    }
  };

  const handleDelete = async (id) => {
    setDeleteId(id);
    setShowDeleteDialog(true);
  };

  const confirmDelete = async () => {
    try {
      const token = await AsyncStorage.getItem("token");
      await authApis(token).delete(
        `${endpoints.learningMaterials}${deleteId}/`
      );
      setShowDeleteDialog(false);
      setDeleteId(null);
      loadMaterials(true);
    } catch (ex) {
      console.error("Failed to delete material", ex);
    }
  };

  if (showForm) {
    return (
      <MaterialForm
        material={editingMaterial}
        onSave={handleSave}
        onCancel={() => {
          setShowForm(false);
          setEditingMaterial(null);
        }}/>
    )
    }
    
    return (
      <>
      {user.is_active===false ? <Text>You need to wait until admin activate your account</Text> : 
      <>
      <FAB
        icon="plus"
        onPress={() => setShowForm(true)}
        style={{
          position: "absolute",
          zIndex: 99,
          margin: 16,
          top: 0,
          right: 0,
        }}
      />
      <Searchbar
        placeholder="Search materials"
        onChangeText={setSearchQuery}
        value={searchQuery}
        style={{ margin: 16 }}
      />
      <Text style={MyStyles.title}>Manage Learning Materials</Text>

      <FlatList
        data={materials}
        keyExtractor={(item) => item.id.toString()}
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        ListFooterComponent={loading && <Text>Loading...</Text>}
        renderItem={({ item }) => (
          <Card style={{ marginVertical: 4 }}>
            <Card.Title
              title={item.title}
              subtitle={`Author: ${item.author}`}
            />
            <Card.Content>
              <Text style={{ fontSize: 12, color: "gray" }}>
                Tags: {item.subject?.map((s) => s.name).join(", ") || "No tags"}
              </Text>
            </Card.Content>
            <Card.Actions>
              <Button
                onPress={() => {
                  setEditingMaterial(item);
                  setShowForm(true);
                }}
              >
                Edit
              </Button>
              <Button
                onPress={() => handleDelete(item.id)}
                buttonColor="red"
                textColor="black"
                style={{ zIndex: 99 }}
              >
                Delete
              </Button>
            </Card.Actions>
          </Card>
        )}
      />

      <Portal>
        <Dialog
          visible={showDeleteDialog}
          onDismiss={() => setShowDeleteDialog(false)}
        >
          <Dialog.Title>Confirm Delete</Dialog.Title>
          <Dialog.Content>
            <Paragraph>
              Are you sure you want to delete this material?
            </Paragraph>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setShowDeleteDialog(false)}>Cancel</Button>
            <Button onPress={confirmDelete} textColor="red">
              Delete
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
      </>}
    </>
  );
};

export default ManageMaterials;
