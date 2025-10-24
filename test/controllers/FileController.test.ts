import { FileController } from '../../src/controllers/FileController';
import { Request, Response } from 'express';
import { FileAggregationService } from '../../src/services/FileAggregationService';
import { ProviderFactory } from '../../src/providers/ProviderFactory';

jest.mock('../../src/services/FileAggregationService');
jest.mock('../../src/providers/ProviderFactory');

describe('FileController', () => {
  let fileController: FileController;
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockJson: jest.Mock;
  let mockStatus: jest.Mock;

  beforeEach(() => {
    fileController = new FileController();
    mockJson = jest.fn().mockReturnThis();
    mockStatus = jest.fn().mockReturnValue({ json: mockJson });
    mockResponse = {
      status: mockStatus,
      json: mockJson,
    };
  });

  describe('getAggregatedFiles', () => {
    it('should return 400 if providers or project is missing', async () => {
      mockRequest = {
        query: {},
      };

      await fileController.getAggregatedFiles(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(400);
      expect(mockJson).toHaveBeenCalledWith({
        error: 'Missing required query parameters: providers and project.',
        details: expect.any(String),
      });
    });

    it('should return 400 if no valid providers are specified', async () => {
      mockRequest = {
        query: {
          providers: 'invalid_provider',
          project: 'P-12345',
        },
      };

      await fileController.getAggregatedFiles(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(400);
      expect(mockJson).toHaveBeenCalledWith({
        error: 'No valid providers specified.',
      });
    });

    it('should return aggregated files for valid providers', async () => {
      const mockFiles = [{ id: '1', name: 'test.pdf' }];
      (FileAggregationService.prototype.getAggregatedFiles as jest.Mock).mockResolvedValue(mockFiles);
      (ProviderFactory.prototype.isSupported as jest.Mock).mockReturnValue(true);

      mockRequest = {
        query: {
          providers: 'bim360,procore',
          project: 'P-12345',
        },
      };

      await fileController.getAggregatedFiles(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockStatus).toHaveBeenCalledWith(200);
      expect(mockJson).toHaveBeenCalledWith({
        status: 'success',
        data: mockFiles,
      });
    });
  });
});