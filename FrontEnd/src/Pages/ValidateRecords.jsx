import React, { useEffect, useState } from "react";
import axios from "axios";
import styled from "styled-components";

const Container = styled.div`
  margin: 20px;
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  margin: 20px 0;

  th, td {
    padding: 12px 15px;
    border: 1px solid #ddd;
    text-align: left;
  }

  th {
    background-color: #f4f4f4;
  }

  tr:nth-child(even) {
    background-color: #f9f9f9;
  }

  tr:hover {
    background-color: #f1f1f1;
  }

  button {
    margin-right: 10px;
    padding: 8px 12px;
    border: none;
    border-radius: 4px;
    cursor: pointer;
  }

  .approve {
    background-color: #4caf50;
    color: white;
  }

  .decline {
    background-color: #f44336;
    color: white;
  }

  .view {
    background-color: #2196f3;
    color: white;
  }
`;

const DropdownContent = styled.div`
  margin-top: 10px;
  padding: 15px;
  background-color: #f9f9f9;
  border: 1px solid #ddd;
  border-radius: 4px;
`;

const ValidateRecords = () => {
  const [records, setRecords] = useState([]);
  const [expandedRow, setExpandedRow] = useState(null);

  useEffect(() => {
    const fetchRecords = async () => {
      try {
        const response = await axios.get(`${import.meta.env.VITE_SIH_PRAGATI_MITRA_URL}/api/records`);
        setRecords(response.data);
      } catch (error) {
        console.error("Error fetching records:", error);
      }
    };
    fetchRecords();
  }, []);

  const handleApprove = async (id) => {
    try {
      await axios.put(`${import.meta.env.VITE_SIH_PRAGATI_MITRA_URL}/api/records/${id}/approve`);
      setRecords(records.filter((record) => record.id !== id));
    } catch (error) {
      console.error("Error approving record:", error);
    }
  };

  const handleDecline = async (id) => {
    try {
      await axios.delete(`${import.meta.env.VITE_SIH_PRAGATI_MITRA_URL}/api/records/${id}`);
      setRecords(records.filter((record) => record.id !== id));
    } catch (error) {
      console.error("Error declining record:", error);
    }
  };

  const toggleDropdown = (id) => {
    setExpandedRow(expandedRow === id ? null : id);
  };

  return (
    <Container>
      <h1>Validate Records</h1>
      <Table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Title</th>
            <th>Description</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {records.map((record) => (
            <React.Fragment key={record.id}>
              <tr>
                <td>{record.id}</td>
                <td>{record.title}</td>
                <td>{record.description}</td>
                <td>
                  <button className="approve" onClick={() => handleApprove(record.id)}>Approve</button>
                  <button className="decline" onClick={() => handleDecline(record.id)}>Decline</button>
                  <button className="view" onClick={() => toggleDropdown(record.id)}>
                    {expandedRow === record.id ? "Hide" : "View"}
                  </button>
                </td>
              </tr>
              {expandedRow === record.id && (
                <tr>
                  <td colSpan="4">
                    <DropdownContent>
                      <p><strong>Serial No:</strong> {record.serialNo}</p>
                      <p><strong>Team Members:</strong> {record.teamMembers}</p>
                      <p><strong>Technology Used:</strong> {record.technologyUsed}</p>
                      <p><strong>Location:</strong> {record.location}</p>
                      <p><strong>Document:</strong> 
                        <a href={record.documentLink} target="_blank" rel="noopener noreferrer">
                          Open Document
                        </a>
                      </p>
                    </DropdownContent>
                  </td>
                </tr>
              )}
            </React.Fragment>
          ))}
        </tbody>
      </Table>
    </Container>
  );
};

export default ValidateRecords;
