// src/components/admin/Administrators.js
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Table, Button, Modal, Form, Input, message, Space } from 'antd';
import { ArrowLeftOutlined, CheckOutlined } from '@ant-design/icons';
import axios from 'axios';

const AdminAdministrators = () => {
    const [administrators, setAdministrators] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [form] = Form.useForm();
    const navigate = useNavigate();

    useEffect(() => {
        fetchAdministrators();
    }, []);

    const fetchAdministrators = async () => {
        try {
            const response = await axios.get('/api/admin/administrators', {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('token')}`
                }
            });
            setAdministrators(response.data);
            setLoading(false);
        } catch (error) {
            message.error('Failed to fetch administrators');
            setLoading(false);
        }
    };

    const showModal = () => {
        setIsModalVisible(true);
    };

    const handleOk = async () => {
        try {
            const values = await form.validateFields();
            await axios.post('/api/admin/administrators', values, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('token')}`
                }
            });
            message.success('Administrator added successfully');
            form.resetFields();
            setIsModalVisible(false);
            fetchAdministrators();
        } catch (error) {
            message.error('Failed to add administrator');
        }
    };

    const handleCancel = () => {
        form.resetFields();
        setIsModalVisible(false);
    };

    const handleApprove = async (userID) => {
        try {
            await axios.patch(`/api/admin/administrators/${userID}/approve`, {}, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('token')}`
                }
            });
            message.success('Administrator approved successfully');
            fetchAdministrators();
        } catch (error) {
            message.error('Failed to approve administrator');
        }
    };

    const handleDelete = async (userID) => {
        try {
            Modal.confirm({
                title: 'Are you sure you want to delete this administrator?',
                content: 'This action cannot be undone',
                okText: 'Yes, delete it',
                okType: 'danger',
                cancelText: 'No, cancel',
                onOk: async () => {
                    localStorage.setItem('deletedAdminId', userID);
                    await axios.delete(`/api/admin/users/${userID}`, {
                        headers: {
                            Authorization: `Bearer ${localStorage.getItem('token')}`
                        }
                    });
                    message.success('Administrator deleted successfully');
                    localStorage.removeItem('deletedAdminId');
                    fetchAdministrators();
                },
                onCancel() {
                    message.info('Deletion cancelled');
                },
            });
        } catch (error) {
            message.error('Failed to delete administrator');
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
            title: 'Role',
            dataIndex: 'role',
            key: 'role',
        },
        {
            title: 'Status',
            dataIndex: 'status',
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
                        onClick={() => handleApprove(record.userID)}
                        disabled={record.status === 'Approved'} // Disable if already approved
                    >
                        Approve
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
                    onClick={() => navigate(-1)} // Go back to previous page
                >
                    Go Back
                </Button>
                <Button 
                    type="primary" 
                    onClick={showModal}
                >
                    Add Administrator
                </Button>
            </div>
            
            <Table 
                columns={columns} 
                dataSource={administrators} 
                loading={loading} 
                rowKey="userID" 
            />

            <Modal 
                title="Add New Administrator" 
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
                        name="role"
                        label="Role"
                        rules={[
                            { 
                                required: true, 
                                message: 'Please input role!'
                            }
                        ]}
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

export default AdminAdministrators;