import { useEffect, useState } from "react";
import Apis, { endpoints } from "../utils/Apis";
import { Chip } from "react-native-paper";
import { TouchableOpacity, View } from "react-native";
import MyStyles from "../styles/MyStyles";

const Majors = ({ setSelectedMajor }) => {
    const [majors, setMajors] = useState([]);

    const loadMajors = async () => {
        let res = await Apis.get(endpoints.majors);
        setMajors(res.data);
    }
    const loadM= async ()=>{
        let res = await Apis.get(`${endpoints.learningMaterials}?major=${majors}`);
        console.log(res.data.results)
    }

    useEffect(() => {
        loadMajors();
    }, []);

    return (
        <View style={MyStyles.row}>
            <TouchableOpacity onPress={() => setSelectedMajor(null)}>
                <Chip icon="label" style={MyStyles.margin}>Tất cả</Chip>
            </TouchableOpacity>

            {majors.map(m => <TouchableOpacity key={m.id} onPress={() => loadM(m.name)}>
                <Chip icon="label" style={MyStyles.margin}>{m.name}</Chip>
            </TouchableOpacity>)}
        </View>
    );
}

export default Majors;