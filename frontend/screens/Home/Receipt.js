import { useContext, useEffect, useState } from "react";
import { View, ScrollView, Text } from "react-native";
import { Button, Card } from "react-native-paper";
import { authApis, endpoints } from "../../utils/Apis";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { MyUserContext } from "../../utils/contexts/MyContext";

const ReceiptItem = ({ receipt }) => (
  <Card style={{ marginVertical: 5 }}>
    <Card.Title
      title={receipt.learning_material?.title}
      subtitle={`Price: ${receipt.price}`}
    />
    <Card.Content>
      <Text>Purchased on: {receipt.created_date}</Text>
    </Card.Content>
  </Card>
);

const BorrowItem = ({ borrow }) => (
  <Card style={{ marginVertical: 5 }}>
    <Card.Title
      title={borrow.material?.title}
      subtitle={`Return date: ${borrow.date_return}`}
    />
    <Card.Content>
      <Text>Borrowed on: {borrow.date_borrow}</Text>
    </Card.Content>
  </Card>
);

const Receipt = () => {
    const [user, dispatch] = useContext(MyUserContext);
  const [receipts, setReceipts] = useState([]);
  const [borrows, setBorrows] = useState([]);
  const [showBorrows, setShowBorrows] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showReceipts, setShowReceipts] = useState(false);

  const loadReceipts = async () => {
    try {
      const token = await AsyncStorage.getItem("token");
      if (token) {
        let res = await authApis(token).get(endpoints["receipts"]);
        setReceipts(res.data);
      }
    } catch (ex) {
      console.error(ex);
    }
  };

  const loadBorrows = async () => {
    try {
      const token = await AsyncStorage.getItem("token");
      if (token) {
        let res = await authApis(token).get(endpoints["borrows"]);
        setBorrows(res.data);
      }
    } catch (ex) {
      console.error(ex);
    }
  };
  useEffect(() => {
    loadReceipts();
  }, []);

  return (
    <ScrollView>
      <View style={{ marginVertical: 12 }}>
        <Button
            mode="contained"
            icon="file-document"
            onPress={() => {
            setShowReceipts(!showReceipts);
            if (!showReceipts) loadReceipts();
            }}
        >
            My Receipts
        </Button>
        </View>
      {loading && <ActivityIndicator size="large" />}
      {showReceipts && (
        <>
            <Text style={{ fontSize: 18, marginTop: 20 }}>Your Receipts:</Text>
            {receipts.map(r => (
            <ReceiptItem key={r.id} receipt={r} />
            ))}
        </>
        )}
      <View style={{ marginVertical: 12 }}>
        <Button
          mode="contained"
          onPress={() => {
            setShowBorrows(!showBorrows);
            if (!showBorrows) loadBorrows();
          }}
        >
          My Borrows
        </Button>
      </View>

      {showBorrows && (
        <>
          <Text style={{ fontSize: 18, marginTop: 20 }}>Your Borrows:</Text>
          {borrows.map((b) => (
            <BorrowItem key={b.id} borrow={b} />
          ))}
        </>
      )}
    </ScrollView>
  );
};

export default Receipt;
