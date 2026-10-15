import express, { Request, Response } from 'express';
import cors from 'cors';
import axios from 'axios';

const app = express();
const PORT = process.env.PORT || 4000;

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';
const AGENTS_SERVICE_URL = process.env.AGENTS_SERVICE_URL || 'http://localhost:8001';
const RAG_SERVICE_URL = process.env.RAG_SERVICE_URL || 'http://localhost:8002';

app.use(cors());
app.use(express.json());

// Health Check
app.get('/health', (req: Request, res: Response) => {
  res.json({
    status: 'ONLINE',
    gateway: 'TowerMind Express API Gateway',
    timestamp: new Date().toISOString()
  });
});

// Tower Metadata API
app.get('/api/v1/towers', (req: Request, res: Response) => {
  const region = (req.query.region as string) || 'Maharashtra';
  const mockTowers = [
    {
      id: 'TWR-MH-0842',
      name: 'Indus Tower Pune West',
      region: 'Maharashtra',
      latitude: 18.5204,
      longitude: 73.8567,
      heightMeters: 45,
      towerType: 'Ground Based (GBT)',
      tenancyFactor: 2.8,
      operators: ['Bharti Airtel', 'Reliance Jio', 'Vodafone Idea'],
      capacityGbps: 10,
      currentTrafficGbps: 7.4,
      powerSource: 'Solar-Hybrid',
      dieselConsumptionLpd: 12.5,
      monthlyOpexInr: 145000,
      status: 'CRITICAL_ALERT'
    },
    {
      id: 'TWR-MH-1102',
      name: 'Bharti Infratel Mumbai Central',
      region: 'Maharashtra',
      latitude: 19.0760,
      longitude: 72.8777,
      heightMeters: 30,
      towerType: 'Rooftop (RTT)',
      tenancyFactor: 3.2,
      operators: ['Bharti Airtel', 'Reliance Jio', 'Vodafone Idea', 'BSNL'],
      capacityGbps: 15,
      currentTrafficGbps: 11.2,
      powerSource: 'Grid-Primary',
      dieselConsumptionLpd: 4.0,
      monthlyOpexInr: 98000,
      status: 'ACTIVE'
    },
    {
      id: 'TWR-MH-0491',
      name: 'ATC Tower Nagpur East',
      region: 'Maharashtra',
      latitude: 21.1458,
      longitude: 79.0882,
      heightMeters: 50,
      towerType: 'Ground Based (GBT)',
      tenancyFactor: 1.8,
      operators: ['Bharti Airtel', 'BSNL'],
      capacityGbps: 5,
      currentTrafficGbps: 4.1,
      powerSource: 'Diesel',
      dieselConsumptionLpd: 38.0,
      monthlyOpexInr: 210000,
      status: 'MAINTENANCE_REQUIRED'
    }
  ];
  res.json({ region, count: mockTowers.length, towers: mockTowers });
});

// Proxy to ML Service - Tower Placement
app.get('/api/v1/placement/optimize', async (req: Request, res: Response) => {
  try {
    const response = await axios.get(`${ML_SERVICE_URL}/api/v1/placement/optimize`, { params: req.query });
    res.json(response.data);
  } catch (err: any) {
    res.status(500).json({ error: 'ML placement service unavailable', details: err.message });
  }
});

// Proxy to ML Service - Predictive Maintenance
app.get('/api/v1/maintenance/telemetry', async (req: Request, res: Response) => {
  try {
    const response = await axios.get(`${ML_SERVICE_URL}/api/v1/maintenance/telemetry`, { params: req.query });
    res.json(response.data);
  } catch (err: any) {
    res.status(500).json({ error: 'ML maintenance service unavailable', details: err.message });
  }
});

// Proxy to ML Service - Energy Forecasting
app.get('/api/v1/energy/forecast', async (req: Request, res: Response) => {
  try {
    const response = await axios.get(`${ML_SERVICE_URL}/api/v1/energy/forecast`, { params: req.query });
    res.json(response.data);
  } catch (err: any) {
    res.status(500).json({ error: 'ML energy service unavailable', details: err.message });
  }
});

// Proxy to ML Service - Spectrum Optimization
app.get('/api/v1/spectrum/optimize', async (req: Request, res: Response) => {
  try {
    const response = await axios.get(`${ML_SERVICE_URL}/api/v1/spectrum/optimize`, { params: req.query });
    res.json(response.data);
  } catch (err: any) {
    res.status(500).json({ error: 'ML spectrum service unavailable', details: err.message });
  }
});

// Proxy to Agents Service
app.post('/api/v1/agents/query', async (req: Request, res: Response) => {
  try {
    const response = await axios.post(`${AGENTS_SERVICE_URL}/api/v1/agents/query`, req.body);
    res.json(response.data);
  } catch (err: any) {
    res.status(500).json({ error: 'Agent orchestrator service unavailable', details: err.message });
  }
});

// Proxy to RAG Service
app.get('/api/v1/rag/search', async (req: Request, res: Response) => {
  try {
    const response = await axios.get(`${RAG_SERVICE_URL}/api/v1/rag/search`, { params: req.query });
    res.json(response.data);
  } catch (err: any) {
    res.status(500).json({ error: 'RAG service unavailable', details: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`[TowerMind API Gateway] Running on port ${PORT}`);
});
