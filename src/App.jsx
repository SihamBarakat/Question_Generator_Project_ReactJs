import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AppContext } from "./Context/AppContext";
import { useContext } from "react";
import Home from "./components/Home/Home";
//auth
import Register from "./pages/Auth/Register";
import Login from "./pages/Auth/Login";
//import Profile from "./pages/Auth/Profile";
// import VerificationPage from './pages/Auth/VerificationPage'
// import Verify from './pages/Auth/Verify';
// import ProtectedRoute from './pages/Auth/ProtectedRoute'
//import VerificationBeforeRegister from './pages/Auth/VerificationBeforeRegister'
//import VerificationCodeForm from './pages/Auth/VerificationCodeForm'
import Logout from "./pages/Auth/Logout";

//doctor
import DocHome from "./pages/Doctor/DocHome";
import DocAllExmas from "./pages/Doctor/DocAllExmas";
import GenerateExam from "./pages/Doctor/GenerateExam";
import AddQuestion from './pages/Doctor/AddQuestion'
import DocQuestions  from "./pages/Doctor/DocQuestions"
import DocProfile from "./pages/Doctor/DocProfile";

//admin
import AdminHome from "./pages/Admin/AdminHome";
import AdminDoctors from "./pages/Admin/AdminDoctors"
import AdminAdministrators from './pages/Admin/AdminAdministrators'

import AdminDepartments from "./pages/Admin/AdminDepartments";
//administ
import AdministHome from './pages/Administrator/AdministHome';
import AdminstDoctors from './pages/Administrator/AdminstDoctors';
import AdminstSubjects from './pages/Administrator/AdminstSubjects';
import GeneratedPapers from './pages/Administrator/GeneratedPapers';
import DoctorPapers from './pages/Administrator/DoctorPapers'
import Footer from "./components/Footer/Footer";


const App = () => {
  const { user } = useContext(AppContext);

  return (
    <BrowserRouter>
      <Routes>
        
        <Route path="/" element={<Home />} />
 
        <Route path="/register" element={user ? <Home /> : <Register />} />
        {/* <Route path="/verify" element={<Verify />} /> */}
        <Route path="/login" element={<Login />} />
        {/* <Route path="/verify-email" element={<VerificationPage />} /> */}
           <Route path="/logout" element={<Logout />} />
        {/* <Route path="/register" element={<VerificationBeforeRegister />} /> */}
        {/* Admin section */}
        <Route path="/admin/home" element={<AdminHome />} />
        <Route path="/admin/dashboard" element={<AdminHome />} />
        <Route path="/admin/doctors" element={<AdminDoctors />} />
        <Route path="/admin/administrators" element={<AdminAdministrators />} />
        <Route path="/admin/settings" element={<AdminHome />} />
       <Route path="/admin/departments" element={<AdminDepartments />} />

        {/* Doctor section */}
        <Route path="/doctor/home" element={<DocHome />} />
        <Route path="/doctor/question" element={<AddQuestion />} />
        <Route path="/doctor/allquestion" element={<DocQuestions />} />
        <Route path="/doctor/generateExam" element={<GenerateExam />} />
        <Route path="/doctor/allexams" element={<DocAllExmas />} />
        <Route path="/doctor/profile" element={<DocProfile />} />
     

        {/* Administrator section */}
         <Route path="/administ/home" element={<AdministHome />} />
           <Route path="/adminst/adminstDoctors" element={<AdminstDoctors />} />
           <Route path="/adminst/adminstSubjects" element={<AdminstSubjects />} />
           <Route path="/adminst/paperList" element={<GeneratedPapers />} />
           {/* <Route path="/adminst/:doctorId/papers" element={<DoctorPapers />} /> */}
        {/* <Route path="/administrator/home" element={<AdministratorHome />} /> */}
      </Routes>
        <Footer /> 
    </BrowserRouter>
  );
};

export default App;
