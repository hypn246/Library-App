import React, { useEffect, useState } from "react";
import { View, Text, ScrollView, ActivityIndicator } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { authApis, endpoints } from "../../utils/Apis";
import MyStyles from "../../styles/MyStyles";

const CompareMaterials = ({ lmId, otherLmId }) => {
  const [comparison, setComparison] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState();

  useEffect(() => {
    loadComparison();
  }, [lmId, otherLmId]);

  const loadComparison = async () => {
    try {
      if (!otherLmId) {
        setError("Nothing to show here");
        return;
      }
      setLoading(true);
      const token = await AsyncStorage.getItem("token");
      if (!token) {
        setError("Please login to compare materials");
        return;
      }
      console.log(endpoints["learningMaterialCompare"](lmId, otherLmId))
      const res = await authApis(token).get(
        endpoints["learningMaterialCompare"](lmId, otherLmId)
      );
      console.log(res);
      setComparison(res.data);
    } catch (ex) {
      console.error(ex);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <ActivityIndicator size="large" />;
  }

  if (error) {
    return (
      <ScrollView style={MyStyles.box} >
        <Text style={{ fontSize: 18, textAlign: "center", marginTop: 50 }}>
          {error}
        </Text>
      </ScrollView>
    );
  }

  if (!comparison) {
    return <Text>No comparison data</Text>;
  }

  return (
    <ScrollView>
      <View style={{ backgroundColor:"white", flexDirection: "row", gap: 10, marginVertical: 20}}>
        {comparison.materials.map((m) => (
          <View
            key={m.id}
            style={MyStyles.box}
          >
            <Text style={{ fontSize: 16, fontWeight: "bold", marginBottom: 4 }}>
              {m.title}
            </Text>
            <Text>- Major: {m.major}</Text>
            <Text>- Tags: {m.tags.join(", ") || "No tags"}</Text>
            <Text>- Year: {m.publish_year}</Text>
            <Text>- Rating: {m.average_rating?m.average_rating:"No rating yet!"}</Text>
          </View>
        ))}
      </View>

      <View style={{ marginBottom:20 }}>
        <Text>Shared Majors: {comparison.shared_majors.join(", ")}</Text>
        <Text>Shared Tags: {comparison.shared_tags.join(", ") || "None"}</Text>
        <Text>
          Publish Year Range: {comparison.publish_year_range.min} –{" "}
          {comparison.publish_year_range.max}
        </Text>
        <Text>
          Rating Range: {comparison.rating_range.min} –{" "}
          {comparison.rating_range.max}
        </Text>
      </View>
    </ScrollView>
  );
};

export default CompareMaterials;
