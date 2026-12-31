import { 
    BookOpen, 
    Calendar,  
    ClipboardCheck,
    LayoutDashboard,  
    MessageSquare, 
    User, 
    Layers,
  } from 'lucide-react';
const studentTabs = [
    { id: 'Dashboard', label: 'Dashboard', icon: LayoutDashboard, path:'/dashboard' },
    { id: 'BrowseCourses', label: 'Explore Batches', icon: BookOpen, path:'/courses'},
    { id: 'LiveSessions', label: 'Live Sessions', icon: Calendar, path:'/liveSessions'},
    { id: 'Notes', label: 'Notes', icon: MessageSquare, path:'/notes' },
    { id: 'ProfileSettings', label: 'Student Profile', icon: User, path:'/profileSetting'}
  ];
const adminTabs = [
    { id: "adminDashboard", label: "Overview System", icon: LayoutDashboard, path:'/adminDashboard'},
    { id: 'allCourses', label: 'All Courses', icon: BookOpen, path:'/allCourses'},
    { id: 'allStudents', label: 'All Students', icon: User, path:'/allStudents'},
    { id: 'instructorApplications', label: 'Instructor Applications', icon: ClipboardCheck, path:'/admin/instructor-applications'},
    { id: 'allTeachers', label: 'All Teachers', icon: User, path:'/allTeachers'},
    { id: 'allBatches', label: 'All Batches', icon: Layers, path:'/allBatches'},
  ]
  const facultyTabs = [
    { id: "facultyDashboard", label: "Overview System", icon: LayoutDashboard, path:'/facultyDashboard'},
    { id: "facultyProfile", label: "Your Profile", icon: User, path:'/facultyProfile'},
    { id: 'batches', label: 'Your Batches', icon: Layers, path:'/facultyBatches'},
  ]

export {
    studentTabs, adminTabs, facultyTabs
}
