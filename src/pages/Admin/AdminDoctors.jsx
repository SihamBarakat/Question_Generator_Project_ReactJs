// src/components/admin/Doctors.js
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Table, Button, Modal, Form, Input, message, Space } from 'antd';
import { ArrowLeftOutlined, CheckOutlined } from '@ant-design/icons';
import axios from 'axios';

const AdminDoctors = () => {
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [form] = Form.useForm();
    const navigate = useNavigate();

    useEffect(() => {
        fetchDoctors();
    }, []);

    const fetchDoctors = async () => {
        try {
            const response = await axios.get('/api/admin/doctors', {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('token')}`
                }
            });
            setDoctors(response.data);
            setLoading(false);
        } catch (error) {
            message.error('Failed to fetch doctors');
            setLoading(false);
        }
    };

    const showModal = () => {
        setIsModalVisible(true);
    };

    const handleOk = async () => {
        try {
            const values = await form.validateFields();
            await axios.post('/api/admin/doctors', values, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('token')}`
                }
            });
            message.success('Doctor added successfully');
            form.resetFields();
            setIsModalVisible(false);
            fetchDoctors();
        } catch (error) {
            message.error('Failed to add doctor');
        }
    };

    const handleCancel = () => {
        form.resetFields();
        setIsModalVisible(false);
    };

    const handleApprove = async (userID) => {
        try {
            await axios.patch(`/api/admin/doctors/${userID}/approve`, {}, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('token')}`
                }
            });
            message.success('Doctor approved successfully');
            fetchDoctors();
        } catch (error) {
            message.error('Failed to approve doctor');
        }
    };

    const handleView = (userID) => {
        localStorage.setItem('selectedDoctorId', userID);
        // Uncomment when you have the doctor details page
        // navigate(`/admin/doctors/${userID}`);
    };

    const handleDelete = async (userID) => {
        try {
            Modal.confirm({
                title: 'Are you sure you want to delete this doctor?',
                content: 'This action cannot be undone',
                okText: 'Yes, delete it',
                okType: 'danger',
                cancelText: 'No, cancel',
                onOk: async () => {
                    localStorage.setItem('deletedDoctorId', userID);
                    await axios.delete(`/api/admin/doctors/${userID}`, {
                        headers: {
                            Authorization: `Bearer ${localStorage.getItem('token')}`
                        }
                    });
                    message.success('Doctor deleted successfully');
                    localStorage.removeItem('deletedDoctorId');
                    fetchDoctors();
                },
                onCancel() {
                    message.info('Deletion cancelled');
                },
            });
        } catch (error) {
            message.error('Failed to delete doctor');
        }
    };

    const columns = [
        {
            title: 'ID',
            dataIndex: 'userID',
            key: 'userID',
        },
        {
            title: 'Name',
            dataIndex: 'name',
            key: 'name',
        },
        {
            title: 'Email',
            dataIndex: 'email',
            key: 'email',
        },
        {
            title: 'Specialization',
            dataIndex: 'specialization',
            key: 'specialization',
        },
        {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            render: (status) => status || 'Pending'
        },
        {
            title: 'Actions',
            key: 'actions',
            render: (_, record) => (
                <Space size="middle">
                    <Button 
                        type="primary" 
                        icon={<CheckOutlined />}
                        onClick={() => handleApprove(record.userID)}
                        disabled={record.status === 'Approved'}
                    >
                        Approve
                    </Button>
                    <Button 
                        type="link" 
                        onClick={() => handleView(record.userID)}
                    >
                        View
                    </Button>
                    <Button 
                        type="link" 
                        danger 
                        onClick={() => handleDelete(record.userID)}
                    >
                        Delete
                    </Button>
                </Space>
            ),
        },
    ];

    return (
        <div style={{ padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                <Button 
                    icon={<ArrowLeftOutlined />}
                    onClick={() => navigate(-1)}
                >
                    Go Back
                </Button>
                <Button 
                    type="primary" 
                    onClick={showModal}
                >
                    Add Doctor
                </Button>
            </div>
            
            <Table 
                columns={columns} 
                dataSource={doctors} 
                loading={loading} 
                rowKey="userID" 
            />

            <Modal 
                title="Add New Doctor" 
                visible={isModalVisible} 
                onOk={handleOk}
                onCancel={handleCancel}
            >
                <Form form={form} layout="vertical">
                    <Form.Item
                        name="name"
                        label="Name"
                        rules={[{ required: true, message: 'Please input name!' }]}
                    >
                        <Input />
                    </Form.Item>
                    <Form.Item
                        name="email"
                        label="Email"
                        rules={[
                            { 
                                required: true, 
                                message: 'Please input email!',
                                type: 'email'
                            }
                        ]}
                    >
                        <Input />
                    </Form.Item>
                    <Form.Item
                        name="specialization"
                        label="Specialization"
                        rules={[{ required: true, message: 'Please input specialization!' }]}
                    >
                        <Input />
                    </Form.Item>
                    <Form.Item
                        name="password"
                        label="Password"
                        rules={[{ required: true, message: 'Please input password!' }]}
                    >
                        <Input.Password />
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};

export default AdminDoctors;


// import { useEffect, useState } from "react";
// import { Link } from "react-router-dom";
// import { motion } from "framer-motion";

// const AdminDoctors = () => {
//   // const exams = [
//   //   { id: 1, name: "Exam 1", price: "$10", image: "https://via.placeholder.com/150" },
//   //   { id: 2, name: "Exam 2", price: "$20", image: "https://via.placeholder.com/150" },
//   //   { id: 3, name: "Exam 3", price: "$30", image: "https://via.placeholder.com/150" },
//   //   { id: 4, name: "Exam 4", price: "$10", image: "https://via.placeholder.com/150" },
//   //   { id: 5, name: "Exam 5", price: "$20", image: "https://via.placeholder.com/150" },
//   //   { id: 6, name: "Exam 6", price: "$30", image: "https://via.placeholder.com/150" },
//   // ];

//   // const SlideLeft = (delay) => {
//   //   return {
//   //     initial: {
//   //       opacity: 0,
//   //       x: 50,
//   //     },
//   //     animate: {
//   //       opacity: 1,
//   //       x: 0,
//   //       transition: {
//   //         duration: 0.3,
//   //         delay: delay,
//   //         ease: "easeInOut",
//   //       },
//   //     },
//   //   };
//   // };
//   const userToken = localStorage.getItem("token");

//   useEffect(() => {
//     fetchUsers();
//   }, []);
//   const [doctors, setDoctors] = useState([]);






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
//       setDoctors(data); // Adjust for pagination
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
//         {doctors.map((user, index) => (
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

// export default AdminDoctors;
