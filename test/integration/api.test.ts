import request from 'supertest';
import app from '../../src/index';
import { FileAggregationService } from '../../src/services/FileAggregationService';

jest.mock('../../src/services/FileAggregationService');

describe('API Integration Tests', () => {
  describe('GET /', () => {
    it('should return service status', async () => {
      const response = await request(app).get('/');
      
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('status', 'cde-transformer');
      expect(response.body).toHaveProperty('time');
    });
  });

  describe('GET /health', () => {
    it('should return health status', async () => {
      const response = await request(app).get('/health');
      
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('name', 'cde-transformer');
      expect(response.body).toHaveProperty('status', 'OK');
      expect(response.body).toHaveProperty('time');
    });
  });

  describe('GET /v1/files', () => {
    beforeEach(() => {
      jest.clearAllMocks();
    });

    it('should return 400 for missing query parameters', async () => {
      const response = await request(app).get('/v1/files');
      
      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });

    it('should return 400 for invalid providers', async () => {
      const response = await request(app)
        .get('/v1/files')
        .query({ providers: 'invalid', project: 'P-12345' });
      
      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error', 'No valid providers specified.');
    });

    it('should return aggregated files for valid request', async () => {
      const mockFiles = [{ id: '1', name: 'test.pdf' }];
      (FileAggregationService.prototype.getAggregatedFiles as jest.Mock)
        .mockResolvedValue(mockFiles);

      const response = await request(app)
        .get('/v1/files')
        .query({ providers: 'bim360,procore', project: 'P-12345' });
      
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('status', 'success');
      expect(response.body).toHaveProperty('data', mockFiles);
    });
  });

  describe('GET /openapi.json', () => {
    it('should return OpenAPI documentation', async () => {
      const response = await request(app).get('/openapi.json');
      
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('openapi');
      expect(response.body).toHaveProperty('info');
      expect(response.body).toHaveProperty('paths');
    });
  });
});