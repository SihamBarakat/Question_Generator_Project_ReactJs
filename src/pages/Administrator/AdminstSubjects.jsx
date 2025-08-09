import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Table, Spin, Modal, List, Tag, Button, Form, Input, message, Space } from 'antd';
import { ArrowLeftOutlined, PlusOutlined } from '@ant-design/icons';

const AdminstSubjects = () => {
    const [subjects, setSubjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedSubject, setSelectedSubject] = useState(null);
    const [doctorsModalVisible, setDoctorsModalVisible] = useState(false);
    const [doctors, setDoctors] = useState([]);
    const [doctorsLoading, setDoctorsLoading] = useState(false);
    const [isAddModalVisible, setIsAddModalVisible] = useState(false);
    const [form] = Form.useForm();
    const navigate = useNavigate();

    useEffect(() => {
        fetchSubjects();
    }, []);

    const fetchSubjects = async () => {
        try {
            const response = await axios.get('/api/adminst/subjects', {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('token')}`
                }
            });
            // Verify the data structure
            console.log('Subjects data:', response.data);
            setSubjects(response.data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching subjects:', error);
            setLoading(false);
        }
    };

    const showDoctors = async (subject) => {
        setSelectedSubject(subject);
        setDoctorsModalVisible(true);
        setDoctorsLoading(true);
        
        try {
            
            const response = await axios.get('/api/adminst/subjects/${subject.SubjectID}/doctors', {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('token')}`
                }
            });
            setDoctors(response.data);
        } catch (error) {
            console.error('Error fetching doctors:', error);
        } finally {
            setDoctorsLoading(false);
        }
    };

    const showAddModal = () => {
        setIsAddModalVisible(true);
    };

    const handleAddOk = async () => {
        try {
            const values = await form.validateFields();
            await axios.post('/api/adminst/subjects', values, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('token')}`
                }
            });
            message.success('Subject added successfully');
            form.resetFields();
            setIsAddModalVisible(false);
            fetchSubjects();
        } catch (error) {
            message.error('Failed to add subject');
        }
    };

    const handleAddCancel = () => {
        form.resetFields();
        setIsAddModalVisible(false);
    };

    const columns = [
        {
            title: 'ID',
            dataIndex: 'SubjectID',
            key: 'SubjectID',
            width: 80,
        },
        {
            title: 'Subject Name',
            dataIndex: 'Name',
            key: 'Name',
            render: (text) => <span className="font-medium">{text}</span>,
        },
        {
            title: 'Course',
            key: 'course',
            render: (_, subject) => {
                // Check if course data exists
                if (subject.course) {
                    return <Tag color="blue">{subject.course.Name}</Tag>;
                }
                
                // If course_id exists but course relation wasn't loaded
                if (subject.CourseID) {
                    return <Tag color="orange">Loading course...</Tag>;
                }
                
                return <Tag color="red">No course assigned</Tag>;
            },
        },
        {
            title: 'Doctors',
            key: 'doctors',
            render: (_, subject) => (
                <span>{subject.doctors?.length || 0} doctors</span>
            ),
        },
        {
            title: 'Actions',
            key: 'actions',
            render: (_, record) => (
                <button 
                    onClick={() => showDoctors(record)}
                    className="text-blue-500 hover:text-blue-700"
                >
                    View Doctors
                </button>
            ),
        },
    ];

    return (
        <div className="p-4">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                <Button 
                    icon={<ArrowLeftOutlined />}
                    onClick={() => navigate(-1)} // Go back to previous page
                >
                    Go Back
                </Button>
                <Button 
                    type="primary" 
                    icon={<PlusOutlined />}
                    onClick={showAddModal}
                >
                    Add Subject
                </Button>
            </div>
            
            <h1 className="text-2xl font-bold mb-4">Subjects</h1>
            
            {loading ? (
                <div className="text-center py-8">
                    <Spin size="large" />
                </div>
            ) : (
                <Table 
                    columns={columns} 
                    dataSource={subjects} 
                    rowKey="id" 
                    bordered
                    pagination={{ pageSize: 10 }}
                />
            )}

            <Modal
                title={`Doctors for ${selectedSubject?.Name || 'Subject'}`}
                open={doctorsModalVisible}
                onCancel={() => setDoctorsModalVisible(false)}
                footer={null}
                width={600}
            >
                <div className="mb-4">
                    <p><strong>Course:</strong> 
                        {selectedSubject?.course?.Name || 
                         (selectedSubject?.course_id ? 'Loading...' : 'Not assigned')}
                    </p>
                </div>
                
                {doctorsLoading ? (
                    <div className="text-center py-8">
                        <Spin size="large" />
                    </div>
                ) : (
                    <List
                        dataSource={doctors}
                        renderItem={(doctor) => (
                            <List.Item>
                                <List.Item.Meta
                                    title={doctor.name}
                                    description={doctor.email}
                                />
                            </List.Item>
                        )}
                    />
                )}
            </Modal>

            <Modal 
                title="Add New Subject" 
                open={isAddModalVisible} 
                onOk={handleAddOk}
                onCancel={handleAddCancel}
            >
                <Form form={form} layout="vertical">
                    <Form.Item
                        name="Name"
                        label="Subject Name"
                        rules={[{ required: true, message: 'Please input subject name!' }]}
                    >
                        <Input />
                    </Form.Item>
                    <Form.Item
                        name="CourseID"
                        label="Course ID"
                        rules={[{ required: true, message: 'Please input course ID!' }]}
                    >
                        <Input />
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};

export default AdminstSubjects;




// import { Link } from "react-router-dom";
// import { motion } from "framer-motion";
// import { useEffect, useState } from "react";

// const AdminstSubjects = () => {
  
//   const userToken = localStorage.getItem("token");

//   useEffect(() => {
//     fetchUsers();
//   }, []);
//   const [subjects, setSubjects] = useState([]);






//   const fetchUsers = async () => {
//     try {
//       const response = await fetch("/api/admin/users/doctors", {
//         headers: {
//           "Content-Type": "application/json",
//           Authorization: `Bearer ${userToken}`,
//         },
//       });

//       if (!response.ok) throw new Error("Failed to fetch users");

//       const data = await response.json();
//       setSubjects(data); // Adjust for pagination
//     } catch (error) {
//       console.error("Error fetching users:", error);
//     }
//   };

//   return (
//     <div className="bg-gray-50 min-h-screen p-6">
//       <div className="flex justify-between items-center mb-8 mt-8">
//         <h1 className="text-3xl font-bold text-center flex-1">All DOCTORS</h1>
//         <button className="bg-primary text-white px-4 py-2 rounded mr-8 hover:bg-secondary">
//           <Link to="/admin/filter">Filter</Link>
//         </button>
//         <button className="bg-primary text-white px-4 py-2 rounded hover:bg-secondary">
//           <Link to="/admin/home">Go Back</Link>
//         </button>
//       </div>

//       <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
//         {subjects.map((user, index) => (
//           <motion.div
//             key={user.id}
//             initial={{ opacity: 0, x: 50 }}
//             animate={{ opacity: 1, x: 0 }}
//             transition={{ duration: 0.3, delay: index * 0.2, ease: "easeInOut" }}
//             className="bg-white rounded-lg shadow-lg p-6 hover:shadow-2xl"
//           >
//             <h2 className="text-lg font-semibold">{user.name}</h2>
//             <p className="text-secondary mt-2">{user.email}</p>
//             <p className="text-gray-600 text-sm">Role: {user.role}</p>
//           </motion.div>
//         ))}
//       </div>
//     </div>
//   );
// };

// export default AdminstSubjects;
