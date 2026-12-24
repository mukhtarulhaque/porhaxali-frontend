import './App.css'
import { Navigate, Route, Routes } from "react-router-dom";
import Login from './components/login/Login';
import Register from './components/login/Signup';
import Landing from './components/login/Landing';
import RequireAuth from './components/auth/RequireAuth';
import AuthHome from './components/pages/AuthHome';
import Layout from './components/pages/Layout';
import Missing from './components/pages/commom/Missing';
import ForgottenPassword from './components/login/ForgottenPassword';
import CoursesPage from './components/pages/student/CoursesPage';
import StudentDashboard from './components/pages/student/StudentDashboard';
import LiveSessions from './components/pages/student/LiveSessions';
import NotesPage from './components/pages/student/NotesPage';
import ProfileSettings from './components/pages/student/ProfileSettings';
import Dashboard from './components/pages/admin/Dashboard';
import AllCourses from './components/pages/admin/AllCourses';
import AllStudents from './components/pages/admin/AllStudents';
import FacultyAccountSetup from './components/login/FacultyAccountSetup';
import FacultyDashboard from './components/pages/faculty/FacultyDashboard';
import CompleteApplication from './components/pages/faculty/CompleteApplication';
import RequireRole from './components/auth/RequireRole';
import InstructorApplicationStatus from './components/pages/faculty/InstructorApplicationStatus';
import InstructorApplications from './components/pages/admin/InstructorApplications';
import InstructorApplicationReview from './components/pages/admin/InstructorApplicationReview';
import FacultyProfile from './components/pages/faculty/FacultyProfile';
import AllTeachers from './components/pages/admin/AllTeachers';
import FacultyBatches from './components/pages/faculty/FacultyBatches';
import AllBatches from './components/pages/admin/AllBatches';
import BatchDetailsPage from './components/pages/faculty/batchDetails/BatchDetailsPage';

function App() {
  return (
    <>
     {/* <div className='text-8xl text-amber-900'>Mehboob</div> */}
     <Routes>
      <Route path='/' element={<Layout />}>
        {/* public routes */}
        <Route path='/login' element={<Login />}></Route>
        <Route path='/register' element={<Register />}></Route>
        <Route path='/' element={<Landing />}></Route>
        <Route path='/forgottenPassword' element={<ForgottenPassword />}></Route>
        <Route path='/faculty/setup-account' element={<FacultyAccountSetup />}></Route>
        
        {/* <Route path='unauthorized' element={<Unauthorized/>}></Route> */}

        {/* protected routes*/}
        <Route element={<RequireAuth />}>
          <Route path='/authUser' element={<AuthHome />}></Route>
          <Route path='/courses' element={<CoursesPage />}></Route>
          <Route path='/dashboard' element={<StudentDashboard />}></Route>
          <Route path='/liveSessions' element={<LiveSessions/>}></Route>
          <Route path='/notes' element={<NotesPage/>}></Route>
          <Route path='/profileSetting' element={<ProfileSettings/>}></Route>
          <Route path='/student/profile' element={<Navigate to="/profileSetting" replace />}></Route>
          {/* Admin routes */}
          <Route element={<RequireRole role="ADMIN" />}>
            <Route path='/adminDashboard' element={<Dashboard/>}></Route>
            <Route path='/allCourses' element={<AllCourses/>}></Route>
            <Route path='/allStudents' element={<AllStudents/>}></Route>
            <Route path='/admin/instructor-applications' element={<InstructorApplications/>}></Route>
            <Route path='/admin/instructor-applications/:applicationId/review' element={<InstructorApplicationReview/>}></Route>
            <Route path='/allTeachers' element={<AllTeachers/>}></Route>
            <Route path='/allBatches' element={<AllBatches/>}></Route>
          </Route>
          {/* Faculty Routes */}
          <Route element={<RequireRole role="INSTRUCTOR" />}>
            <Route path='/facultyDashboard' element={<FacultyDashboard/>}></Route>
            <Route path='/facultyProfile' element={<FacultyProfile/>}></Route>
            <Route path='/facultyBatches' element={<FacultyBatches/>}></Route>
            <Route path="/batch-details/:batchId" element={<BatchDetailsPage />} />
          </Route>
          <Route element={<RequireRole role="INSTRUCTOR_APPLICANT" />}>
            <Route path='/completeFacultyApplication' element={<CompleteApplication/>}></Route>
            <Route path='/completeFacultyApplication/documents' element={<CompleteApplication initialStep={3}/>}></Route>
            <Route path='/faculty/application/status' element={<InstructorApplicationStatus/>}></Route>
            <Route path='/faculty/application/view' element={<CompleteApplication initialStep={4} readOnly/>}></Route>
          </Route>
        </Route>
        {/* catch all*/}
        <Route path='*' element={<Missing />}></Route>
      </Route>
    </Routes>
    </>
  )
}

export default App
