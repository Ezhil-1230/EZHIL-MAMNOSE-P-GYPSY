// import React, { useState, useEffect } from 'react';
// import { useNavigate } from 'react-router-dom';
// import './LoginSignup.css';

// export const LoginSignup = () => {
//   const [isLogin, setIsLogin] = useState(true); // Tracks whether the form is in Login or Sign Up mode
//   const [formData, setFormData] = useState({
//     name: '',
//     email: '',
//     password: '',
//   });

//   const navigate = useNavigate(); // For navigation

//   // Check if the user is already logged in (check token in localStorage)
//   useEffect(() => {
//     const token = localStorage.getItem('auth_token');
//     if (token) {
//       navigate('/account');  // Redirect to account page if already logged in
//     }
//   }, [navigate]);

//   // Toggle between Login and Sign Up forms
//   const toggleForm = () => setIsLogin(!isLogin);

//   // Handle input changes
//   const handleChange = (e) => {
//     setFormData({
//       ...formData,
//       [e.target.name]: e.target.value,
//     });
//   };

//   // Login function
//   const login = async () => {
//     try {
//       const response = await fetch('http://localhost:4000/api/auth/login', {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//         },
//         body: JSON.stringify(formData),
//       });
//       const data = await response.json();

//       if (!response.ok) throw new Error(data.message || 'Login failed');

//       // Store the token and username in localStorage
//       localStorage.setItem('auth_token', data.token);
//       localStorage.setItem('user_name', data.username); 
//       localStorage.setItem('user_email', data.email);// Assuming the backend returns the username

//       console.log('Login successful:', data);

//       // Redirect based on the user role
//       navigate(data.redirectUrl);  // Redirect based on the redirectUrl from backend
//     } catch (error) {
//       console.error('Error during login:', error.message || error);
//       alert(error.message || 'Something went wrong during login.');
//     }
//   };

//   // Signup function
//   const signup = async () => {
//     try {
//       const response = await fetch('http://localhost:4000/api/auth/signup', {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//         },
//         body: JSON.stringify(formData),
//       });
//       const data = await response.json();

//       if (!response.ok) throw new Error(data.message || 'Signup failed');

//       // Store the token and username in localStorage
//       localStorage.setItem('auth_token', data.token);
//       localStorage.setItem('user_name', data.username);
//       localStorage.setItem('user_email', data.email);
//        // Assuming the backend returns the username

//       console.log('Signup successful:', data);

//       // Redirect based on the user role
//       navigate(data.redirectUrl || '/account');  // Redirect based on the redirectUrl from backend
//     } catch (error) {
//       console.error('Error during signup:', error.message || error);
//       alert(error.message || 'Something went wrong during signup.');
//     }
//   };

//   // Handle form submission
//   const handleSubmit = (e) => {
//     e.preventDefault(); // Prevent the page from reloading
//     if (!isLogin && !formData.name) {
//       alert('Please enter your name for signup!');
//       return;
//     }
//     if (!formData.email || !formData.password) {
//       alert('Please fill all the fields!');
//       return;
//     }
//     if (isLogin) {
//       login(); // Call the login function
//     } else {
//       signup(); // Call the signup function
//     }
//   };

//   return (
//     <div className="login-signup-container">
//       <div className="form-wrapper">
//         <h2>{isLogin ? 'Login' : 'Sign Up'}</h2>
//         <form onSubmit={handleSubmit}>
//           {!isLogin && (
//             <>
//               <label>Full Name</label>
//               <input
//                 type="text"
//                 name="name"
//                 placeholder="Enter your name"
//                 value={formData.name}
//                 onChange={handleChange}
//               />
//             </>
//           )}
//           <label>Email</label>
//           <input
//             type="email"
//             name="email"
//             placeholder="Enter your email"
//             value={formData.email}
//             onChange={handleChange}
//           />
//           <label>Password</label>
//           <input
//             type="password"
//             name="password"
//             placeholder="Enter your password"
//             value={formData.password}
//             onChange={handleChange}
//           />
//           <button type="submit">{isLogin ? 'Login' : 'Sign Up'}</button>
//         </form>
//         <p onClick={toggleForm} className="toggle-text">
//           {isLogin
//             ? "Don't have an account? Sign up"
//             : 'Already have an account? Login'}
//         </p>
//       </div>
//     </div>
//   );
// };

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './LoginSignup.css';

export const LoginSignup = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [step, setStep] = useState(1); // Step 1: form, Step 2: OTP
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  });
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
const [isAdmin, setIsAdmin] = useState(false);
  const navigate = useNavigate();

useEffect(() => {

  const params = new URLSearchParams(window.location.search);

  if (params.get("admin") === "true") {
    setIsAdmin(true);
    console.log("ADMIN MODE ENABLED");
  }

  const token = localStorage.getItem('auth_token');

  if (token) {
    navigate('/account');
  }

}, [navigate]);

  const toggleForm = () => {
    setIsLogin(!isLogin);
    setStep(1);
    setOtp('');
    setFormData({ name: '', email: '', password: '' });
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Step 1: Login
// const login = async () => {
//   try {
//     setLoading(true);

//     const response = await fetch('http://localhost:4000/api/auth/login', {
//       method: 'POST',
//       headers: {
//         'Content-Type': 'application/json',
//       },
//       body: JSON.stringify(formData),
//     });

//     const data = await response.json();

//     console.log("LOGIN RESPONSE:", data);

//     if (!response.ok) {
//       throw new Error(data.message || 'Login failed');
//     }

//     // Store user data
//     localStorage.setItem('auth_token', data.token);
//     localStorage.setItem('user_name', data.username);
//     localStorage.setItem('user_email', data.email);
//     localStorage.setItem('user_role', data.role);

//     // Redirect based on role
//     if (data.role === 'admin') {
//       navigate('/admin');
//     }
//     else if (data.role === 'vendor') {
//       navigate('/anklets');
//     }
//     else {
//       navigate('/');
//     }

//   } catch (error) {
//     console.error('Login Error:', error);
//     alert(error.message || 'Something went wrong during login.');
//   } finally {
//     setLoading(false);
//   }
// };

const login = async () => {
  try {
    setLoading(true);

    // USE DIFFERENT ENDPOINT BASED ON isAdmin
    const endpoint = isAdmin
      ? 'http://localhost:4000/api/auth/admin-login'
      : 'http://localhost:4000/api/auth/login';

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Login failed');

    localStorage.setItem('auth_token', data.token);
    localStorage.setItem('user_name', data.username);
    localStorage.setItem('user_email', data.email);
    localStorage.setItem('user_role', data.role);

    // if (data.role === 'admin') {
    //   navigate('/admin');
    // } else if (data.role === 'vendor') {
    //   navigate('/anklets');
    // } else {
    //   navigate('/');
    // }
    if (data.redirectUrl) {
  navigate(data.redirectUrl);
} else if (data.role === 'admin') {
  navigate('/admin');
} else if (data.role === 'vendor') {
  navigate('/anklets');
} else {
  navigate('/');
}

  } catch (error) {
    alert(error.message || 'Something went wrong during login.');
  } finally {
    setLoading(false);
  }
};


  // Step 1: Send OTP
  const sendOtp = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:4000/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: formData.email }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to send OTP');

      alert('OTP sent to your email! Check your inbox.');
      setStep(2); // Move to OTP step
    } catch (error) {
      alert(error.message || 'Something went wrong while sending OTP.');
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify OTP and create account
  const verifyOtpAndSignup = async () => {
  try {
    setLoading(true);

    const response = await fetch('http://localhost:4000/api/auth/signup', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },

      body: JSON.stringify({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        otp: otp,
        role: isAdmin ? "admin" : "user"
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Signup failed');
    }

    alert("Signup successful! Please login now.");

    // Redirect back to login page
    setIsLogin(true);
    setStep(1);

  } catch (error) {
    alert(error.message || 'Something went wrong during signup.');
  } finally {
    setLoading(false);
  }
};

  const handleSubmit = (e) => {
    e.preventDefault();

    if (isLogin) {
      if (!formData.email || !formData.password) {
        alert('Please fill all the fields!');
        return;
      }
      login();
    } else {
      if (step === 1) {
        // Validate before sending OTP
        if (!formData.name || !formData.email || !formData.password) {
          alert('Please fill all the fields!');
          return;
        }
        sendOtp();
      } else {
        // Verify OTP
        if (!otp) {
          alert('Please enter the OTP sent to your email!');
          return;
        }
        verifyOtpAndSignup();
      }
    }
  };

  return (
    <div className="login-signup-container">
      <div className="form-wrapper">
        <h2>{isLogin ? 'Login' : step === 1 ? 'Sign Up' : 'Verify OTP'}</h2>

        <form onSubmit={handleSubmit}>

          {/* SIGNUP STEP 1 - Details form */}
          {!isLogin && step === 1 && (
            <>
              <label>Full Name</label>
              <input
                type="text"
                name="name"
                placeholder="Enter your name"
                value={formData.name}
                onChange={handleChange}
              />
            </>
          )}

          {/* LOGIN or SIGNUP STEP 1 - Email & Password */}
          {(isLogin || step === 1) && (
            <>
              <label>Email</label>
              <input
                type="email"
                name="email"
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleChange}
              />
              <label>Password</label>
              <input
                type="password"
                name="password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
              />
            </>
          )}

          {/* SIGNUP STEP 2 - OTP input */}
          {!isLogin && step === 2 && (
            <>
              <p style={{ color: '#666', marginBottom: '10px' }}>
                OTP sent to <strong>{formData.email}</strong>
              </p>
              <label>Enter OTP</label>
              <input
                type="text"
                name="otp"
                placeholder="Enter 6-digit OTP"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                maxLength={6}
              />
              <p
                onClick={sendOtp}
                style={{ cursor: 'pointer', color: '#800020', fontSize: '13px' }}
              >
                Didn't receive OTP? Resend
              </p>
            </>
          )}

          <button type="submit" disabled={loading}>
            {loading
              ? 'Please wait...'
              : isLogin
              ? 'Login'
              : step === 1
              ? 'Send OTP'
              : 'Verify & Sign Up'}
          </button>
        </form>

        <p onClick={toggleForm} className="toggle-text">
          {isLogin
            ? "Don't have an account? Sign up"
            : 'Already have an account? Login'}
        </p>
      </div>
    </div>
  );
};