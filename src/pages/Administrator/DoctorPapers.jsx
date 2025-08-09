import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams } from 'react-router-dom';
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Typography, Avatar, Box } from '@mui/material';

const DoctorPapers = () => {
    const { doctorId } = useParams();
    const [doctor, setDoctor] = useState(null);
    const [papers, setPapers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await axios.get(`/api/doctors/${doctorId}/papers`);
                setDoctor(response.data.doctor);
                setPapers(response.data.papers.data);
                setLoading(false);
            } catch (error) {
                console.error('Error fetching doctor papers:', error);
                setLoading(false);
            }
        };

        fetchData();
    }, [doctorId]);

    if (loading) return <Typography>Loading...</Typography>;
    if (!doctor) return <Typography>Doctor not found</Typography>;

    return (
        <Paper elevation={3} sx={{ p: 2 }}>
            <Box display="flex" alignItems="center" mb={3}>
                <Avatar sx={{ width: 56, height: 56, mr: 2 }}>
                    {doctor.Name.charAt(0)}
                </Avatar>
                <div>
                    <Typography variant="h5">{doctor.Name}</Typography>
                    <Typography variant="body2" color="text.secondary">{doctor.Email}</Typography>
                </div>
            </Box>
            
            <Typography variant="h6" gutterBottom>
                Generated Exam Papers
            </Typography>
            <TableContainer>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>Paper Name</TableCell>
                            <TableCell>Subject</TableCell>
                            <TableCell>Generated Date</TableCell>
                            <TableCell>Status</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {papers.map((paper) => (
                            <TableRow key={paper.PaperID}>
                                <TableCell>{paper.Name}</TableCell>
                                <TableCell>{paper.subject?.Name}</TableCell>
                                <TableCell>{new Date(paper.DateGenerated).toLocaleDateString()}</TableCell>
                                <TableCell>{paper.Status}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
        </Paper>
    );
};

export default DoctorPapers;