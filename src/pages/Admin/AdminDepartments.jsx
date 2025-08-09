
// src/components/admin/departments.js
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Table, Button, Modal, Form, Input, message, Space } from 'antd';
import { ArrowLeftOutlined, CheckOutlined } from '@ant-design/icons';
import axios from 'axios';

const AdminDepartments = () => {
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [form] = Form.useForm();
    const navigate = useNavigate();

    useEffect(() => {
        fetchDepartments();
    }, []);

    const fetchDepartments = async () => {
        try {
            const response = await axios.get('/api/admin/departments',
                   {
  headers: { Authorization: `Bearer ${localStorage.getItem('token')}`
                   }
                
              
            });
            setDepartments(response.data);
            setLoading(false);
        } catch (error) {
            message.error('Failed to fetch departments');
            setLoading(false);
        }
    };

    const showModal = () => {
        setIsModalVisible(true);
    };

    const handleOk = async () => {
        try {
            const values = await form.validateFields();
            await axios.post('/api/admin/departments', values, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('token')}`
                }
            });
            message.success('Department added successfully');
            form.resetFields();
            setIsModalVisible(false);
            fetchDepartments();
        } catch (error) {
            message.error('Failed to add department');
        }
    };

    const handleCancel = () => {
        form.resetFields();
        setIsModalVisible(false);
    };

    const handleView = (departmentId) => {
        localStorage.setItem('selectedDepartmentId', departmentId);
        //navigate(`/admin/departments/${departmentId}`);
    };

    const handleApprove = async (departmentId) => {
        try {
            await axios.patch(`/api/admin/departments/${departmentId}/approve`, {}, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('token')}`
                }
            });
            message.success('Department approved successfully');
            fetchDepartments();
        } catch (error) {
            message.error('Failed to approve department');
        }
    };

    const handleDelete = async (departmentId) => {
        try {
            localStorage.setItem('deletedDepartmentId', departmentId);
            
            await axios.delete(`/api/admin/departments/${departmentId}`, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('token')}`
                }
            });
            
            message.success('Department deleted successfully');
            localStorage.removeItem('deletedDepartmentId');
            fetchDepartments();
        } catch (error) {
            message.error('Failed to delete department');
        }
    };

    const columns = [
        {
            title: 'ID',
            dataIndex: 'DepartmentID',
            key: 'id',
        },
        {
            title: 'Name',
            dataIndex: 'Name',
            key: 'name',
        },
        {
            title: 'Status',
            dataIndex: 'Status',
            key: 'status',
            render: (status) => status || 'Pending' // Default to 'Pending' if status is not set
        },
        {
            title: 'Actions',
            key: 'actions',
            render: (_, record) => (
                <Space size="middle">
                    <Button 
                        type="primary" 
                        icon={<CheckOutlined />}
                        onClick={() => handleApprove(record.DepartmentID)}
                        disabled={record.Status === 'Approved'} // Disable if already approved
                    >
                        Approve
                    </Button>
                    <Button 
                        type="link" 
                        danger 
                        onClick={() => handleDelete(record.DepartmentID)}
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
                    onClick={() => navigate(-1)} // Go back to previous page
                >
                    Go Back
                </Button>
                <Button 
                    type="primary" 
                    onClick={showModal}
                >
                    Add Department
                </Button>
            </div>
            
            <Table 
                columns={columns} 
                dataSource={departments} 
                loading={loading} 
                rowKey="DepartmentID" 
            />

            <Modal 
                title="Add New Department" 
                visible={isModalVisible} 
                onOk={handleOk}
                onCancel={handleCancel}
            >
                <Form form={form} layout="vertical">
                    <Form.Item
                        name="Name"
                        label="Department Name"
                        rules={[{ required: true, message: 'Please input department name!' }]}
                    >
                        <Input />
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};

export default AdminDepartments;








// // src/components/admin/departments.js
// import { useState, useEffect } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { Table, Button, Modal, Form, Input, message } from 'antd';
// import axios from 'axios';

// const AdminDepartments = () => {
//     const [departments, setDepartments] = useState([]);
//     const [loading, setLoading] = useState(true);
//     const [isModalVisible, setIsModalVisible] = useState(false);
//     const [form] = Form.useForm();
//     const navigate = useNavigate();

//     useEffect(() => {
//         fetchDepartments();
//     }, []);

//     const fetchDepartments = async () => {
//         try {
//             const response = await axios.get('/api/admin/departments', {
//                 headers: {
//                     Authorization: `Bearer ${localStorage.getItem('token')}`
//                 }
//             });
//             setDepartments(response.data);
//             setLoading(false);
//         } catch (error) {
//             message.error('Failed to fetch departments');
//             setLoading(false);
//         }
//     };

//     const showModal = () => {
//         setIsModalVisible(true);
//     };

//     const handleOk = async () => {
//         try {
//             const values = await form.validateFields();
//             await axios.post('/api/admin/departments', values, {
//                 headers: {
//                     Authorization: `Bearer ${localStorage.getItem('token')}`
//                 }
//             });
//             message.success('Department added successfully');
//             form.resetFields();
//             setIsModalVisible(false);
//             fetchDepartments();
//         } catch (error) {
//             message.error('Failed to add department');
//         }
//     };

//     const handleCancel = () => {
//         form.resetFields();
//         setIsModalVisible(false);
//     };

//     const handleView = (departmentId) => {
//         // Store department ID in localStorage
//         localStorage.setItem('selectedDepartmentId', departmentId);
//         // Navigate to department details page
//         //navigate(`/admin/departments/${departmentId}`);
//     };

//     const handleDelete = async (departmentId) => {
//         try {
//             // Store department ID in localStorage before deletion
//             localStorage.setItem('deletedDepartmentId', departmentId);
            
//             await axios.delete(`/api/admin/departments/${departmentId}`, {
//                 headers: {
//                     Authorization: `Bearer ${localStorage.getItem('token')}`
//                 }
//             });
            
//             message.success('Department deleted successfully');
            
//             // Remove the stored ID after successful deletion
//             localStorage.removeItem('deletedDepartmentId');
            
//             fetchDepartments();
//         } catch (error) {
//             message.error('Failed to delete department');
//         }
//     };

//     const columns = [
//         {
//             title: 'ID',
//             dataIndex: 'DepartmentID',
//             key: 'id',
//         },
//         {
//             title: 'Name',
//             dataIndex: 'Name',
//             key: 'name',
//         },
//         {
//             title: 'Actions',
//             key: 'actions',
//             render: (_, record) => (
//                 <>
//                     <Button 
//                         type="link" 
//                         onClick={() => handleView(record.DepartmentID)}
//                         style={{ marginRight: 8 }}
//                     >
//                         View
//                     </Button>
//                     <Button 
//                         type="link" 
//                         danger 
//                         onClick={() => handleDelete(record.DepartmentID)}
//                     >
//                         Delete
//                     </Button>
//                 </>
//             ),
//         },
//     ];

//     return (
//         <div style={{ padding: '20px' }}>
//             <Button 
//                 type="primary" 
//                 onClick={showModal}
//                 style={{ marginBottom: '16px' }}
//             >
//                 Add Department
//             </Button>
//             <Table 
//                 columns={columns} 
//                 dataSource={departments} 
//                 loading={loading} 
//                 rowKey="DepartmentID" 
//             />

//             <Modal 
//                 title="Add New Department" 
//                 visible={isModalVisible} 
//                 onOk={handleOk}
//                 onCancel={handleCancel}
//             >
//                 <Form form={form} layout="vertical">
//                     <Form.Item
//                         name="Name"
//                         label="Department Name"
//                         rules={[{ required: true, message: 'Please input department name!' }]}
//                     >
//                         <Input />
//                     </Form.Item>
//                 </Form>
//             </Modal>
//         </div>
//     );
// };

// export default AdminDepartments;



//هذا الصحيح
// import { Link } from "react-router-dom";
// import { motion } from "framer-motion";
// import { useEffect, useState } from "react";
// const AdminDepartments = () => {
// //   const exams = [
// //     { id: 1, name: "Exam 1", price: "$10", image: "https://via.placeholder.com/150" },
// //     { id: 2, name: "Exam 2", price: "$20", image: "https://via.placeholder.com/150" },
// //     { id: 3, name: "Exam 3", price: "$30", image: "https://via.placeholder.com/150" },
// //     { id: 4, name: "Exam 4", price: "$10", image: "https://via.placeholder.com/150" },
// //     { id: 5, name: "Exam 5", price: "$20", image: "https://via.placeholder.com/150" },
// //     { id: 6, name: "Exam 6", price: "$30", image: "https://via.placeholder.com/150" },
// //   ];

// //   const SlideLeft = (delay) => {
// //     return {
// //       initial: {
// //         opacity: 0,
// //         x: 50,
// //       },
// //       animate: {
// //         opacity: 1,
// //         x: 0,
// //         transition: {
// //           duration: 0.3,
// //           delay: delay,
// //           ease: "easeInOut",
// //         },
// //       },
// //     };
// //   };

//   const [departments, setDepartments] = useState([]);
//     // const [loading, setLoading] = useState(true);
//     // const [error, setError] = useState(null);
//    const userToken = localStorage.getItem("token");

//    useEffect(() => {
//     fetchDepartments();
//   }, []);

//   const fetchDepartments = async () => {
//     try {
//       const response = await fetch("/admin/departments", {
//         headers: {

//           Authorization: `Bearer ${userToken}`,
//         },
//       });

//       if (!response.ok) throw new Error("Failed to fetch users");

//       const data = await response.json();
//        setDepartments(data);// Adjust for pagination
//     } catch (error) {
//       console.error("Error fetching users:", error);
//     }
//   };

//     // if (loading) return <p>Loading...</p>;
//     // if (error) return <p className="text-red-500">{error}</p>;

//     return (
//         <div className="bg-gray-50 min-h-screen p-6">
//         <div className="flex justify-between items-center mb-8 mt-8">
//           <h1 className="text-3xl font-bold text-center flex-1">All DEPARTMENTS</h1>
//           <button className="bg-primary text-white px-4 py-2 rounded mr-8 hover:bg-secondary">
//             <Link to="/admin/filter">Filter</Link>
//           </button>
//           <button className="bg-primary text-white px-4 py-2 rounded hover:bg-secondary">
//             <Link to="/admin/home">Go Back</Link>
//           </button>
//         </div>

//         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
//         {departments.map((dept,index) => (
//           <motion.div
//             key={dept.id}
//             initial={{ opacity: 0, x: 50 }}
//             animate={{ opacity: 1, x: 0 }}
//             transition={{ duration: 0.3, delay: index * 0.2, ease: "easeInOut" }}
//             className="bg-white rounded-lg shadow-lg p-6 hover:shadow-2xl"
//           >
//             <h2 className="text-lg font-semibold">{dept.name}</h2>
//             <p className="text-secondary mt-2">{dept.user ? dept.user.name : "No User"}</p>

//           </motion.div>
//         ))}

//         {/* {departments.map((dept) => (
//             <tr key={dept.id} className="text-center">
//               <td className="border border-gray-400 px-4 py-2">{dept.name}</td>
//               <td className="border border-gray-400 px-4 py-2">{dept.user ? dept.user.name : "No User"}</td>
//             </tr>
//           ))} */}
//         </div>
//       </div>
//     );
// };

// export default AdminDepartments;
