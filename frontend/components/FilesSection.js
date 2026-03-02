import { Image, Text, TouchableOpacity } from "react-native";
import { Card, List, IconButton, Button } from "react-native-paper";

const FilesSection = ({ material, downloadFile, handlePayment }) => {
    const hasFiles = material.files && material.files.length > 0;
    const isPremium = material.is_premium;
    const isLocked = isPremium && !hasFiles;

    return (
        <>
            <Text style={{ fontSize: 18, marginTop: 12, marginBottom: 6 }}>Files</Text>
            {isLocked ? (
                <Card>
                    <Card.Content>
                        <Text>This is premium content. Please pay to unlock files.</Text>
                        <Button mode="contained" onPress={handlePayment} style={{ marginTop: 8 }}>
                            Pay Now
                        </Button>
                    </Card.Content>
                </Card>
            ) : hasFiles ? (
                material.files.map(file => (
                    <List.Item
                        key={file.id}
                        title={file.name}
                        description={file.data}
                        left={() => <TouchableOpacity onPress={() => downloadFile(file.data)}>
                            <Image source={{ uri: file.data }} style={{width:48, height:48, borderRadius: 4}} />
                        </TouchableOpacity>}
                        right={() => <IconButton icon="download" onPress={() => downloadFile(file.data)} />}
                    />
                ))
            ) : (
                <Text>No files available</Text>
            )}
        </>
    );
};

export default FilesSection;