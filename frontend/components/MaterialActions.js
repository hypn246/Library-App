import { View } from "react-native";
import { Button } from "react-native-paper";

const MaterialActions = ({ material, handlePayment, handleBorrow }) => {
    return (
        <View style={{flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12}}>
            <View style={{flex: 1, marginRight: 6}}>
                {material.is_premium && !material.files?.length && (
                    <Button mode="contained" onPress={handlePayment}>Pay to Access</Button>
                )}
            </View>

            <View style={{flex: 1, marginLeft: 6}}>
                {material.genre === 1 ? (
                    <Button mode="contained" onPress={handleBorrow} disabled={material.is_borrowed}>Borrow</Button>
                ) : (
                    <Button mode="outlined" disabled>Not borrowable</Button>
                )}
            </View>
        </View>
    );
};

export default MaterialActions;