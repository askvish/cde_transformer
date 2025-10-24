import { FileAggregationService } from '../../src/services/FileAggregationService';
import { ProviderFactory } from '../../src/providers/ProviderFactory';
import { IFileMetadata, CDESource } from '../../src/interfaces/CommonSchema';
import { ICDEProvider } from '../../src/providers/ICDEProvider';

jest.mock('../../src/providers/ProviderFactory');

describe('FileAggregationService', () => {
  let service: FileAggregationService;
  let mockProviderFactory: {
    getProvider: jest.Mock<any, any>;
    isSupported: jest.Mock<any, any>;
  };

  beforeEach(() => {
    mockProviderFactory = {
      getProvider: jest.fn(),
      isSupported: jest.fn().mockReturnValue(true)
    };
    service = new FileAggregationService(mockProviderFactory as unknown as ProviderFactory);
  });

  describe('getAggregatedFiles', () => {
    const mockProjectId = 'P-12345';
    const mockSources: CDESource[] = ['bim360', 'procore'];
    const mockFiles: IFileMetadata[] = [
      {
        fileId: '1',
        name: 'test1.pdf',
        size: 1000,
        source: 'bim360',
        projectId: mockProjectId,
        version: '1',
        downloadUrl: 'https://example.com/test1.pdf',
        updatedAt: '2023-01-02T00:00:00Z'
      },
      {
        fileId: '2',
        name: 'test2.pdf',
        size: 2000,
        source: 'procore',
        projectId: mockProjectId,
        version: '1',
        downloadUrl: 'https://example.com/test2.pdf',
        updatedAt: '2023-01-03T00:00:00Z'
      }
    ];

    it('should fetch and aggregate files from multiple providers', async () => {
      const mockProvider: ICDEProvider = {
        source: 'bim360',
        fetchFiles: jest.fn().mockResolvedValue([mockFiles[0]])
      };

      mockProviderFactory.getProvider.mockResolvedValue(mockProvider);

      const result = await service.getAggregatedFiles(mockSources, mockProjectId);

      expect(mockProviderFactory.getProvider).toHaveBeenCalledTimes(2);
      expect(mockProvider.fetchFiles).toHaveBeenCalledWith(mockProjectId);
      expect(result).toHaveLength(1);
      expect(result[0]).toEqual(mockFiles[0]);
    });

    it('should handle provider failures gracefully', async () => {
      const mockProvider1: ICDEProvider = {
        source: 'bim360',
        fetchFiles: jest.fn().mockRejectedValue(new Error('Provider error'))
      };
      const mockProvider2: ICDEProvider = {
        source: 'procore',
        fetchFiles: jest.fn().mockResolvedValue([mockFiles[1]])
      };

      mockProviderFactory.getProvider
        .mockResolvedValueOnce(mockProvider1)
        .mockResolvedValueOnce(mockProvider2);

      const result = await service.getAggregatedFiles(mockSources, mockProjectId);

      expect(result).toHaveLength(1);
      expect(result[0]).toEqual(mockFiles[1]);
    });

    it('should resolve duplicates and keep newest version', async () => {
      const duplicateFile = {
        ...mockFiles[0],
        updatedAt: '2023-01-04T00:00:00Z',
        source: 'procore'
      };

      const mockProvider: ICDEProvider = {
        source: 'procore',
        fetchFiles: jest.fn()
          .mockResolvedValueOnce([mockFiles[0]])
          .mockResolvedValueOnce([duplicateFile])
      };

      mockProviderFactory.getProvider.mockResolvedValue(mockProvider);

      const result = await service.getAggregatedFiles(mockSources, mockProjectId);

      expect(result).toHaveLength(1);
      expect(result[0]).toEqual(duplicateFile);
    });
  });
});