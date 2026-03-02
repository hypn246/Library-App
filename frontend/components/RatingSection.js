import { View, Text } from "react-native";
import { Button, TextInput, IconButton, Menu, Icon } from "react-native-paper";

const RatingSection = ({
  userRating,
  rating,
  setRating,
  ratingComment,
  setRatingComment,
  handleRate,
}) => {
  if (userRating) {
    return (
      <>
        <Text>Your rating: </Text>
              <View style={{ flexDirection: "row" }}>
                {[1, 2, 3, 4, 5].map((i) => (
                  <IconButton
                    key={i}
                    icon={i <= userRating.rate ? "star" : "star-outline"}
                    color={i <= userRating.rate ? "#FFD700" : "#CCC" }
                    size={28}
                    disabled
                  />
                ))}
              </View>

          {userRating.comment && (
            <Text style={{ marginTop: 8 }}>{userRating.comment}</Text>
          )}

      </>
    );
  }

  return (
    <View style={{ marginBottom: 12 }}>
      <Text style={{ fontSize: 18, marginBottom: 6 }}>Rate this Material</Text>
      <View style={{ flexDirection: "row" }}>
        {[1, 2, 3, 4, 5].map((i) => (
          <IconButton
            key={i}
            icon={rating >= i ? "star" : "star-outline"}
            color={rating >= i ? "#FFD700" : "#777"}
            size={28}
            onPress={() => setRating(i)}
          />
        ))}
      </View>
      <TextInput
        label="Add a comment with your rating (optional)"
        value={ratingComment}
        onChangeText={setRatingComment}
        multiline
        style={{ marginTop: 8 }}
      />
      <Button mode="contained" onPress={handleRate} style={{ marginTop: 8 }}>
        Submit Rating
      </Button>
    </View>
  );
};

export default RatingSection;
