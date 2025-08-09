// src/components/admin/Doctors.js
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Table, Button, Modal, Form, Input, message, Space, Tag, Select } from 'antd';
import { ArrowLeftOutlined, CheckOutlined } from '@ant-design/icons';
import axios from 'axios';

const AdminstDoctors = () => {
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [subjects, setSubjects] = useState([
        'Cardiology',
        'Neurology',
        'Pediatrics',
        'Orthopedics',
        'Dermatology',
        'Oncology',
        'Gynecology',
        'Psychiatry'
    ]);
    const [form] = Form.useForm();
    const navigate = useNavigate();

    useEffect(() => {
        fetchDoctors();
    }, []);

    const fetchDoctors = async () => {
        try {
            const response = await axios.get('/api/adminst/doctors', {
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
            await axios.post('/api/adminst/doctors', {
                ...values,
                specializations: values.specializations
            }, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('token')}`
                }
            });
            message.success('Doctor added successfully');
            form.resetFields();
            setIsModalVisible(false);
            fetchDoctors();
        } catch (error) {
            message.error(error.response?.data?.message || 'Failed to add doctor');
        }
    };

    const handleCancel = () => {
        form.resetFields();
        setIsModalVisible(false);
    };

    const handleApprove = async (doctorId) => {
        try {
            await axios.patch(`/api/adminst/doctors/${doctorId}/approve`, {}, {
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

    const handleView = (doctorId) => {
        navigate(`/admin/doctors/${doctorId}`);
    };

    const handleDelete = async (doctorId) => {
        try {
            Modal.confirm({
                title: 'Are you sure you want to delete this doctor?',
                content: 'This action cannot be undone',
                okText: 'Yes, delete it',
                okType: 'danger',
                cancelText: 'No, cancel',
                onOk: async () => {
                    await axios.delete(`/api/admin/doctors/${doctorId}`, {
                        headers: {
                            Authorization: `Bearer ${localStorage.getItem('token')}`
                        }
                    });
                    message.success('Doctor deleted successfully');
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
            render: (text, record) => (
                <a onClick={() => handleView(record.userID)}>{text}</a>
            )
        },
        {
            title: 'Email',
            dataIndex: 'email',
            key: 'email',
        },
        {
            title: 'Specializations',
            dataIndex: 'specializations',
            key: 'specializations',
            render: (specializations) => (
                <Space size={[0, 8]} wrap>
                    {specializations?.map((spec, index) => (
                        <Tag color="blue" key={index}>
                            {spec}
                        </Tag>
                    ))}
                </Space>
            )
        },
        {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            render: (status) => (
                <Tag color={status === 'Approved' ? 'green' : 'orange'}>
                    {status || 'Pending'}
                </Tag>
            )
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
                        View Details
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
                bordered
                title={() => <h2>Doctors and Their Specializations</h2>}
            />

            <Modal 
                title="Add New Doctor" 
                open={isModalVisible} 
                onOk={handleOk}
                onCancel={handleCancel}
                width={700}
            >
                <Form form={form} layout="vertical">
                    <Form.Item
                        name="name"
                        label="Full Name"
                        rules={[{ required: true, message: 'Please input name!' }]}
                    >
                        <Input placeholder="Dr. John Doe" />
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
                        <Input placeholder="doctor@example.com" />
                    </Form.Item>
                    <Form.Item
                        name="specializations"
                        label="Specializations"
                        rules={[{ required: true, message: 'Please select at least one specialization!' }]}
                    >
                        <Select
                            mode="multiple"
                            placeholder="Select specializations"
                            options={subjects.map(subject => ({
                                value: subject,
                                label: subject
                            }))}
                        />
                    </Form.Item>
                    <Form.Item
                        name="password"
                        label="Password"
                        rules={[{ required: true, message: 'Please input password!' }]}
                    >
                        <Input.Password placeholder="At least 8 characters" />
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};

export default AdminstDoctors;


// import { Link } from "react-router-dom";
// import { motion } from "framer-motion";
// import { useEffect, useState } from "react";

// const AdminstDoctors = () => {
  
//   //const userToken = localStorage.getItem("token");
//   const userToken = localStorage.getItem("token");

//   useEffect(() => {
//     fetchUsers();
//   }, []);
//   const [doctors, setDoctors] = useState([]);






//   const fetchUsers = async () => {
//     try {
//       const response = await fetch("/api/adminst/users/doctors", {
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

// export default AdminstDoctors;
