import { useState } from "react";
import LearningMaterials from "../../components/LearningMaterials";

const Homepage = () => {
    const [selectedMajor, setSelectedMajor] = useState();

    return (
        <>
            <LearningMaterials major={selectedMajor} />
        </>
    );
}

export default Homepage;