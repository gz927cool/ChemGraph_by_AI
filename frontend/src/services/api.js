import axios from 'axios';

const API_URL = 'http://localhost:8000/api';

export const getChemicals = async (skip = 0, limit = 100) => {
  const { data } = await axios.get(`${API_URL}/chemicals`, { params: { skip, limit } });
  return data;
};

export const searchChemicals = async (query) => {
  const { data } = await axios.get(`${API_URL}/search`, { params: { q: query } });
  return data;
};

export const getChemical = async (id) => {
  const { data } = await axios.get(`${API_URL}/chemicals/${id}`);
  return data;
};

export const getGraphData = async () => {
  const { data } = await axios.get(`${API_URL}/graph`);
  return data;
};
