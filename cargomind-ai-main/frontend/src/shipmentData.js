export const MOCK_SHIPMENTS = [
  {
    id: 'SHP-8924',
    type: 'Electronics',
    category: 'High-Value',
    origin: 'Shenzhen, CN',
    destination: 'Los Angeles, US',
    trustScore: 42.5,
    status: 'High Risk',
    anomalyType: 'Physical Tampering',
    reasoning: 'Seal texture mismatch and vibration anomaly detected at port entry.',
    blockchainHash: '0x9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08',
    telemetry: {
      temperature: 22.5,
      vibration: 4.2,
      light: 0.1,
      connectivity: 98
    },
    forensicFindings: [
      {
        title: 'Computer Vision (Seal Authenticity)',
        result: 'Mismatch Detected',
        detail: 'SSIM dropped to 68%. Surface scratch patterns do not align.',
        status: 'critical'
      },
      {
        title: 'Deep Learning (Behavioral)',
        result: 'Vibration Spike',
        detail: '4.2G impact detected in Quadrant B while vessel was at anchor.',
        status: 'warning'
      }
    ],
    anomalousQuadrant: 'B'
  },
  {
    id: 'SHP-1002',
    type: 'Pharmaceuticals',
    category: 'Cold Chain',
    origin: 'Basel, CH',
    destination: 'New York, US',
    trustScore: 82.1,
    status: 'Critical',
    anomalyType: 'Cold Chain Breach',
    reasoning: 'Temperature spike detected at Checkpoint Gamma. Internal cooling failure suspected.',
    blockchainHash: '0x3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4',
    telemetry: {
      temperature: 32.4,
      vibration: 1.2,
      light: 0.0,
      connectivity: 100
    },
    forensicFindings: [
      {
        title: 'ML Risk Engine (Thermal)',
        result: 'Critical Breach',
        detail: 'Temperature exceeded 8°C threshold for 4 consecutive hours.',
        status: 'critical'
      },
      {
        title: 'IoT Diagnostics',
        result: 'Power Failure',
        detail: 'Sub-zero cooling unit reported voltage drop at 04:00 UTC.',
        status: 'critical'
      }
    ],
    anomalousQuadrant: 'A'
  },
  {
    id: 'SHP-3005',
    type: 'Luxury Goods',
    category: 'Premium',
    origin: 'Paris, FR',
    destination: 'Dubai, AE',
    trustScore: 94.2,
    status: 'Suspicious',
    anomalyType: 'Document Mismatch',
    reasoning: 'NLP engine detected discrepancy in unit quantity between invoice and manifest.',
    blockchainHash: '0x1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2',
    telemetry: {
      temperature: 24.1,
      vibration: 0.8,
      light: 0.4,
      connectivity: 95
    },
    forensicFindings: [
      {
        title: 'NLP Document Intelligence',
        result: 'Quantity Discrepancy',
        detail: 'Manifest lists 1,400 units; Commercial invoice lists 1,200.',
        status: 'warning'
      },
      {
        title: 'Chain of Custody',
        result: 'Supplier Flag',
        detail: 'Source origin matched known high-risk transshipment hub.',
        status: 'warning'
      }
    ],
    anomalousQuadrant: 'D'
  }
];
