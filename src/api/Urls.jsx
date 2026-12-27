const REGISTER = 'api/auth/register';
const FACULTY_REGISTRATION = 'api/auth/faculty-registration';
const FACULTY_ACCOUNT_SETUP = 'api/auth/faculty/setup-account';
const VERIFYOTP = 'api/auth/otp/verify';
const RESENDOTP = 'api/auth/otp/resend';
const LOGIN = 'api/auth/login';
const REFRESH = 'api/auth/refresh';
const LOGOUT = 'api/auth/logout';
const FORCE_LOGOUT = 'api/auth/force-logout-requests';
const GET_CURRENT_USER = 'api/auth/me';

// temporary development deployment access
const DEVELOPMENT_ACCESS_REQUEST_OTP = 'api/development-access/otp/request';
const DEVELOPMENT_ACCESS_VERIFY_OTP = 'api/development-access/otp/verify';
const DEVELOPMENT_ACCESS_STATUS = 'api/development-access/status';
const DEVELOPMENT_ACCESS_LOGOUT = 'api/development-access/logout';

//admin api
const GET_SUBJECTS = 'api/subjects/';
const POST_SUBJECTS = 'api/subjects/';
const GET_CLASS_MASTERS = 'api/class-masters';
const GET_FORCE_LOGOUT_REQUEST = 'api/admin/users/force-logout-requests';
const ADMIN_INSTRUCTOR_APPLICATIONS = 'api/admin/instructor-applications';
const ADMIN_INSTRUCTOR_APPLICATION_COUNTS = `${ADMIN_INSTRUCTOR_APPLICATIONS}/counts`;
//const GET_ALL_INSTRUCTORS = 'api/instructors';
const GET_ALL_INSTRUCTORS_PUBLIC = 'api/public/instructors'; 
const GET_CLASS_MASTERS_BYID = 'api/class-masters/byclassid/';

//student api
const GET_MY_STUDENT_PROFILE = 'api/student-profiles/me';
const SAVE_MY_STUDENT_PROFILE = 'api/student-profiles/me';
const GET_STUDENTS = 'api/student/all';

//instructor applicant api
const MY_INSTRUCTOR_APPLICATION = 'api/instructor-applications/me';
const INSTRUCTOR_APPLICATION_SUBMIT_URL = `${MY_INSTRUCTOR_APPLICATION}/submit`;
const INSTRUCTOR_DOCUMENT_UPLOAD_URL = `${MY_INSTRUCTOR_APPLICATION}/documents/upload-url`;
const INSTRUCTOR_REQUIRED_DOCUMENT_TYPES_URL = `${MY_INSTRUCTOR_APPLICATION}/documents/required-types`;
const INSTRUCTOR_PROFILE_PHOTO_URL = `${MY_INSTRUCTOR_APPLICATION}/profile-photo`;
const GET_INSTRUCTOR_PROFILE_PHOTO_URL = `api/instructors/me/profile-photo/view-url`;
const GET_LOGIN_INSTRUCTOR = "api/instructors/me";
const GET_LOGIN_INSTRUCTOR_SUBJECTS = 'api/instructor/me/subjects';

//batches api
const GET_FACULTY_BATCHES = 'api/batches/instructor/';
const POST_BATCH = 'api/batches';
const GET_ALL_BATCHES = 'api/batches';
const PATCH_BATCH_APP_REJECT = 'api/batches';
const GET_BATCH_BY_ID = 'api/batches';
const GET_ALL_BATCHES_PUBLIC = 'api/batches/public';


export {
    FACULTY_REGISTRATION,FACULTY_ACCOUNT_SETUP,REGISTER,VERIFYOTP,RESENDOTP,LOGIN,REFRESH,LOGOUT,FORCE_LOGOUT,GET_SUBJECTS,POST_SUBJECTS,GET_CLASS_MASTERS,
    GET_CURRENT_USER,GET_MY_STUDENT_PROFILE,SAVE_MY_STUDENT_PROFILE,GET_FORCE_LOGOUT_REQUEST,GET_STUDENTS,
    MY_INSTRUCTOR_APPLICATION,INSTRUCTOR_APPLICATION_SUBMIT_URL,INSTRUCTOR_DOCUMENT_UPLOAD_URL,INSTRUCTOR_REQUIRED_DOCUMENT_TYPES_URL,
    INSTRUCTOR_PROFILE_PHOTO_URL,ADMIN_INSTRUCTOR_APPLICATIONS,ADMIN_INSTRUCTOR_APPLICATION_COUNTS,
    DEVELOPMENT_ACCESS_REQUEST_OTP,DEVELOPMENT_ACCESS_VERIFY_OTP,DEVELOPMENT_ACCESS_STATUS,DEVELOPMENT_ACCESS_LOGOUT,
    GET_INSTRUCTOR_PROFILE_PHOTO_URL, GET_LOGIN_INSTRUCTOR, GET_LOGIN_INSTRUCTOR_SUBJECTS,
    GET_ALL_INSTRUCTORS_PUBLIC, GET_FACULTY_BATCHES, POST_BATCH, GET_CLASS_MASTERS_BYID,GET_ALL_BATCHES
    ,PATCH_BATCH_APP_REJECT,GET_BATCH_BY_ID,GET_ALL_BATCHES_PUBLIC
}
