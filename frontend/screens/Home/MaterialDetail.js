import { useContext, useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import MyStyles from "../../styles/MyStyles";
import Apis, { authApis, BASE_URL, endpoints } from "../../utils/Apis";
import { MyUserContext } from "../../utils/contexts/MyContext";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as FileSystem from 'expo-file-system/legacy';
import {
  Divider,
  Dialog,
  Portal,
  Paragraph,
  Button,
} from "react-native-paper";
import MaterialHeader from "../../components/MaterialHeader";
import MaterialActions from "../../components/MaterialActions";
import FilesSection from "../../components/FilesSection";
import RatingSection from "../../components/RatingSection";
import CommentsSection from "../../components/CommentsSection";
import ModalCompare from "../../components/ModalCompare";
import { Linking } from "react-native";

const MaterialDetail = ({ route }) => {
  const materialId = route?.params?.materialId;
  const [material, setMaterial] = useState(null);
  const [loading, setLoading] = useState(false);
  const [user] = useContext(MyUserContext);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [ratingComment, setRatingComment] = useState("");
  const [comments, setComments] = useState([]);
  const [replyTo, setReplyTo] = useState(null); 
  const [userRating, setUserRating] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState("");
  const [showMessageDialog, setShowMessageDialog] = useState(false);
  const [messageTitle, setMessageTitle] = useState("");
  const [messageContent, setMessageContent] = useState("");
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [confirmTitle, setConfirmTitle] = useState("");
  const [confirmContent, setConfirmContent] = useState("");
  const [loginRequired, setLoginRequired] = useState(false);
  const [onConfirmYes, setOnConfirmYes]=useState(false)

  const loadMaterial = async () => {
    console.log(route.params)
    try {
      console.log(user)
      setLoading(true);
      const token = await AsyncStorage.getItem("token");
      if (!token) {
        setLoginRequired(true);
        return;
      }
      let res = await authApis(token).get(endpoints["learningMaterialDetail"](materialId));
      setMaterial(res.data);
      let rated = await authApis(token).get(endpoints["learningMaterialUserRating"](materialId))

      console.log(rated.data)
      rated?setUserRating(rated.data):null

    } catch (ex) {
      console.error(ex);
      setMessageTitle("Error");
      setMessageContent("Failed to load material details");
      setShowMessageDialog(true);
    } finally {
      setLoading(false);
    }
  };

  const loadComments = async () => {
    try {
      const token = await AsyncStorage.getItem("token");
      let res = await authApis(token).get(
        endpoints["learningMaterialComments"](materialId)
      );
      setComments(res.data ? res.data : []);
    } catch (ex) {
      console.error(ex);
      setComments([]);
    }
  };

  const handlePayment = async () => {
    try {
      const token = await AsyncStorage.getItem("token");
      if (!token) {
        setMessageTitle("Login Required");
        setMessageContent("Please login to make payment");
        setShowMessageDialog(true);
        return;
      }
      let res = await authApis(token).post(
        endpoints["learningMaterialPayment"](materialId)
      );
      setMessageTitle("Success");
      setMessageContent("Payment successful");
      setShowMessageDialog(true);
      loadMaterial(); 
    } catch (ex) {
      console.error(ex);
      setMessageTitle("Error");
      setMessageContent("Payment failed");
      setShowMessageDialog(true);
    }
  };

  const handleBorrow = async () => {
    try {
      const token = await AsyncStorage.getItem("token");
      if (!token) {
        setMessageTitle("Login Required");
        setMessageContent("Please login to borrow");
        setShowMessageDialog(true);
        return;
      }
      let res = await authApis(token).post(
        endpoints["learningMaterialBorrow"](materialId),
        {},
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
        }
      );
      setMessageTitle("Success");
      setMessageContent("Borrow request submitted");
      setShowMessageDialog(true);
    } catch (ex) {
      console.error(ex);
      setMessageTitle("Error");
      setMessageContent("Borrow failed");
      setShowMessageDialog(true);
    }
  };

  const handleRate = async () => {
    try {
      const token = await AsyncStorage.getItem("token");
      console.log(token)
      if (!token) {
        setMessageTitle("Login Required");
        setMessageContent("Please login to rate");
        setShowMessageDialog(true);
        return;
      }
      if (!rating) {
        setMessageTitle("Validation");
        setMessageContent("Please choose a rating between 1 and 5");
        setShowMessageDialog(true);
        return;
      }

      let data = new FormData();
      data.append("rate", rating);
      data.append("comment", ratingComment);

      console.log(data)
      try {
        console.log("pre post")
        let res=await authApis(token).post(endpoints["learningMaterialRate"](materialId), data,{
    headers: {
      "Content-Type": "multipart/form-data",
     
    }});

        console.log(res.data)
        setMessageTitle("Success");
        setMessageContent("Rating submitted");
        setShowMessageDialog(true);
        setRating(0);
        setRatingComment("");
        loadComments();
        loadMaterial();
        
      } catch (error) {
        console.error(error)
      }

    } catch (ex) {
      console.error(ex);
      setMessageTitle("Error");
      setMessageContent(ex.response.data.error);
      setShowMessageDialog(true);
    }
  };

  const handleAddComment = async () => {
    try {
      const token = await AsyncStorage.getItem("token");
      if (!token) {
        setMessageTitle("Login Required");
        setMessageContent("Please login to comment");
        setShowMessageDialog(true);
        return;
      }
      let cmt = new FormData();
      cmt.append("content", comment);
      replyTo ? cmt.append("parent", replyTo) : console.log("no parent");

      let res = await authApis(token).post(
        endpoints["learningMaterialComments"](materialId),
        cmt, {
    headers: {
      "Content-Type": "multipart/form-data",
    }}
      );
      if (replyTo) {
        setComments((prev) => {
          prev.map((c) =>
            c.id === replyTo
              ? { ...c, replies: [res.data, ...(c.replies || [])] }
              : c
          );
          return [res.data, ...prev];
        });
      } else {
        setComments([res.data, ...comments]);
      }
      setComment("");
      setReplyTo(null);
    } catch (ex) {
      console.error(ex);
      setMessageTitle("Error");
      setMessageContent("Comment failed");
      setShowMessageDialog(true);
    }
  };

  const handleEditComment = async (commentId, newContent) => {
    try {
      const token = await AsyncStorage.getItem("token");
      if (!token) {
        setMessageTitle("Login Required");
        setMessageContent("Please login to edit comment");
        setShowMessageDialog(true);
        return;
      }
      let data=new FormData()
      data.append("content", newContent)
      let res = await authApis(token).patch(
        endpoints["learningMaterialUpdateComment"](materialId, commentId), data, {
    headers: {
      "Content-Type": "multipart/form-data",
     
    }}
      );
      setMessageTitle("Success");
      setMessageContent("Comment updated");
      setShowMessageDialog(true);
      loadComments();
      setEditingId(null);
      setEditText("");
    } catch (ex) {
      console.error(ex);
      setMessageTitle("Error");
      setMessageContent("Failed to edit comment");
      setShowMessageDialog(true);
    }
  };

const handleDeleteComment = (commentId) => {
  setConfirmTitle("Confirm Delete");
  setConfirmContent("Are you sure you want to delete this comment?");

  setOnConfirmYes(async () => {
    try {
      const token = await AsyncStorage.getItem("token");
      if (!token) {
        setMessageTitle("Login Required");
        setMessageContent("Please login to delete comment");
        setShowMessageDialog(true);
        return;
      }

      await authApis(token).delete(
        endpoints["learningMaterialDeleteComment"](materialId, commentId), 
      );

      setMessageTitle("Success");
      setMessageContent("Comment deleted");
      setShowMessageDialog(true);
      loadComments();
    } catch (ex) {
      console.error(ex);
      setMessageTitle("Error");
      setMessageContent("Failed to delete comment");
      setShowMessageDialog(true);
    }
  });

  setShowConfirmDialog(true);
};

  useEffect(() => {
    loadMaterial();
    loadComments();
  }, [materialId, user]);

  if (loginRequired) {
    return (
      <ScrollView style={MyStyles.padding}>
        <Text style={{ fontSize: 18, textAlign: "center", marginTop: 50 }}>
          Please login to view material details
        </Text>
      </ScrollView>
    );
  }

  if (loading) {
    return <ActivityIndicator size="large" />;
  }

  if (!material) {
    return <Text>Material not found</Text>;
  }

  const downloadFile = async (fileUrl, fileName) => {
    // try {
    //   const downloadPath = BASE_URL + fileName;

    //   const download = FileSystem.createDownloadResumable(
    //     fileUrl,
    //     downloadPath
    //   );
    //   const result = await download.downloadAsync();

    //   if (result.status === 200) {
    //     await shareAsync(result.uri);
    //   } else {
    //     console.info("Download failed: " + result.status);
    //   }
    // } catch (err) {
    //   console.error("Download error:", err);
    // }

    try {
    await Linking.openURL(`${BASE_URL}${fileUrl}`);
  } catch (e) {
    console.error("Open file error:", e);
  }
  };

  return (
    <ScrollView style={MyStyles.padding}>
      <MaterialHeader material={material} />

      <Text style={{ fontSize: 14, marginVertical: 8 }}>
        Tags: {material.subject?.map((s) => s.name).join(", ") || "No tags"}
      </Text>

      <MaterialActions
        material={material}
        handlePayment={handlePayment}
        handleBorrow={handleBorrow}
      />

      <ModalCompare lmId={materialId}  />

      <Divider style={{ marginVertical: 12 }} />

      <FilesSection
        material={material}
        downloadFile={downloadFile}
        handlePayment={handlePayment}
      />

      <Divider style={{ marginVertical: 12 }} />

      <RatingSection
        userRating={userRating}
        rating={rating}
        setRating={setRating}
        ratingComment={ratingComment}
        setRatingComment={setRatingComment}
        handleRate={handleRate}
      />

      <Divider style={{ marginVertical: 12 }} />

      <CommentsSection
        comment={comment}
        setComment={setComment}
        replyTo={replyTo}
        setReplyTo={setReplyTo}
        handleAddComment={handleAddComment}
        comments={comments}
        user={user}
        editingId={editingId}
        setEditingId={setEditingId}
        editText={editText}
        setEditText={setEditText}
        handleEditComment={handleEditComment}
        handleDeleteComment={handleDeleteComment}
      />
      <Portal>
        <Dialog
          visible={showMessageDialog}
          onDismiss={() => setShowMessageDialog(false)}
        >
          <Dialog.Title>{messageTitle}</Dialog.Title>
          <Dialog.Content>
            <Paragraph>{messageContent}</Paragraph>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setShowMessageDialog(false)}>OK</Button>
          </Dialog.Actions>
        </Dialog>
        <Dialog
          visible={showConfirmDialog}
          onDismiss={() => setShowConfirmDialog(false)}
        >
          <Dialog.Title>{confirmTitle}</Dialog.Title>
          <Dialog.Content>
            <Paragraph>{confirmContent}</Paragraph>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setShowConfirmDialog(false)}>Cancel</Button>
            <Button
              onPress={() => {
                setShowConfirmDialog(false);
                setOnConfirmYes(true) && handleDeleteComment();
              }}
              textColor="red"
            >
              Delete
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </ScrollView>
  );
};

export default MaterialDetail;
