import { Route, Routes } from "react-router-dom";
import Home from "./pages/Home";
import OrganisationDetails from "./pages/OrganisationDetails";

function App() {
  return (
   <Routes>
    <Route path="/" element={<Home/>}/>
    <Route path="/organisation/:orgCode" element={<OrganisationDetails/>}/>
   </Routes>
  );
}

export default App;
