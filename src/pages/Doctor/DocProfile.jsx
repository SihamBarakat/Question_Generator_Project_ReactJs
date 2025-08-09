//import Navbar from "../../components/Navbar";
import { motion } from "framer-motion";
import ProfilePic from "../../assets/hero.png"; // Placeholder for a profile picture
import { IoMdSettings, IoMdLogOut } from "react-icons/io";
import { Link } from "react-router-dom";
import React, { useEffect, useState } from 'react';

const profileFadeIn = (delay) => ({
  initial: { opacity: 0, y: 30 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 120, duration: 0.5, delay: delay },
  },
});

const DocProfile = () => {
  const [user, setUser] = useState(null);
  const [name, setName] = useState('');
  const [createdAt,setCreatedAt]=useState('');
  const [email, setEmail] = useState('');


  // const isoDate = "2025-02-25T10:24:07.000000Z";

  // Convert ISO date to a Date object
  const date = new Date(createdAt);
const customFormat = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}:${String(date.getSeconds()).padStart(2, '0')}`;
  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await fetch('/profile', {
        method: 'GET',
        headers: { 
          Authorization: `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json',
        },
      });
      if (!response.ok) {
        throw new Error('Failed to fetch profile');
      }
      const data = await response.json();
      setUser(data);
      setName(data.name);
      setCreatedAt(data.created_at)
      setEmail(data.email);
    } catch (error) {
      console.error('Error fetching profile:', error);
    }
  };

  const updateProfile = async () => {
    try {
      const response = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 
          Authorization: `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, email }),
      });
      if (!response.ok) {
        throw new Error('Failed to update profile');
      }
      const data = await response.json();
      setUser(data);
      alert('Profile updated successfully!');
    } catch (error) {
      console.error('Error updating profile:', error);
    }
  };

  return (
    <section className="bg-light min-h-screen">
      <div className="container mx-auto px-4 lg:px-0 py-10">
        <motion.div
          className="bg-white shadow-lg rounded-lg p-6 md:p-10 grid grid-cols-1 md:grid-cols-3 gap-8 items-center"
          variants={profileFadeIn(0.2)}
          initial="initial"
          animate="animate"
        >
          {/* Profile Picture */}
          <div className="flex flex-col items-center">
            <img
              src={ProfilePic}
              alt="User Profile"
              className="w-40 h-40 rounded-full border-4 border-secondary drop-shadow-lg"
            />
            <motion.h2
              variants={profileFadeIn(0.3)}
              className="text-2xl font-semibold mt-4"
            >
              {name}
            </motion.h2>
            <motion.p
              variants={profileFadeIn(0.4)}
              className="text-gray-500 text-sm"
            >
              {email}
            </motion.p>
          </div>

          {/* User Info */}
          <div className="space-y-4 text-center md:text-left">
            <motion.h3
              variants={profileFadeIn(0.5)}
              className="text-xl font-bold text-secondary"
            >
              Profile Information
            </motion.h3>
            <motion.p
              variants={profileFadeIn(0.6)}
              className="text-gray-700"
            >
              Name: <span className="font-medium">{name}</span>
            </motion.p>
            <motion.p
              variants={profileFadeIn(0.6)}
              className="text-gray-700"
            >
              Role: <span className="font-medium">{localStorage.getItem("userRole") || "User"}</span>
            </motion.p>
            <motion.p
              variants={profileFadeIn(0.7)}
              className="text-gray-700"
            >
              Member since: <span className="font-medium">{customFormat}</span>
            </motion.p>
            <motion.div
              variants={profileFadeIn(0.8)}
              className="flex gap-4 justify-center md:justify-start"
            >
              <Link
                to="/settings"
                className="secondary-btn flex items-center gap-2 group"
              >
                Settings <IoMdSettings className="text-xl" />
              </Link>
              <Link
                to="/logout"
                className="danger-btn flex items-center gap-2 group"
              >
                Logout <IoMdLogOut className="text-xl" />
              </Link>
            </motion.div>
          </div>

          {/* Activities */}
          <motion.div
            variants={profileFadeIn(0.9)}
            className="bg-light shadow-md rounded-md p-4 space-y-3"
          >
            <h4 className="text-lg font-bold text-secondary">My Activities</h4>
            <ul className="space-y-2 text-gray-700">
              <li className="flex items-center gap-2">
                <span className="block w-2 h-2 bg-secondary rounded-full"></span>
                Completed 10 courses
              </li>
              <li className="flex items-center gap-2">
                <span className="block w-2 h-2 bg-secondary rounded-full"></span>
                50 hours spent learning
              </li>
              <li className="flex items-center gap-2">
                <span className="block w-2 h-2 bg-secondary rounded-full"></span>
                Achieved 5 certifications
              </li>
            </ul>
          </motion.div>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            type="submit"
            className="px-6 py-2 text-white bg-primary rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 hover:bg-secondary"
            onClick={updateProfile}
          >
            Update Profile
          </motion.button>
        </motion.div>
      </div>
    </section>
  );
};

export default DocProfile;