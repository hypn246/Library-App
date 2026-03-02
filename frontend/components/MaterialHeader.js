import { Image, Text, View } from "react-native";
import { Card } from "react-native-paper";

const MaterialHeader = ({ material }) => {
    const GENRE_MAP = {1: 'PHYSICAL', 2: 'DIGITAL', 3: 'DVD', 4: 'AUDIO'};

    return (
        <Card style={{marginBottom: 12}}>
            {material.thumbnail && (
                <Card.Cover source={{ uri: material.thumbnail }} />
            )}
            <Card.Content>
                <Text style={{fontSize: 20, fontWeight: 'bold', marginBottom: 6}}>{material.title}</Text>
                <Text style={{color: '#666', marginBottom: 8}}>{material.author}</Text>

                <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'}}>
                    <View style={{flex: 1}}>
                        <Text numberOfLines={3}>{material.description}</Text>
                        <Text style={{marginTop: 8, fontSize: 14}}>Average Rating: {material.avg_rating ? material.avg_rating.toFixed(1) : 'No ratings'} / 5</Text>
                    </View>

                    <View style={{width: 120, marginLeft: 12}}>
                        <Text style={{fontSize: 12, color: '#333'}}>Year: {material.publish_year}</Text>
                        <Text style={{fontSize: 12, color: '#333'}}>Major: {material.major?.name || '-'}</Text>
                        <Text style={{fontSize: 12, color: '#333'}}>Genre: {GENRE_MAP[material.genre] || material.genre}</Text>
                        {material.is_premium && <Text style={{fontSize: 12, color: '#B12704'}}>Price: {material.price}</Text>}
                        <Text style={{marginTop:6}}>{material.is_borrowed? 'Currently borrowed' : 'Available'}</Text>
                    </View>
                </View>
            </Card.Content>
        </Card>
    );
};

export default MaterialHeader;