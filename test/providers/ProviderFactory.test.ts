import { ProviderFactory } from '../../src/providers/ProviderFactory';
import { ICDEProvider } from '../../src/providers/ICDEProvider';
import { CDESource } from '../../src/interfaces/CommonSchema';
import { AconexProvider } from '../../src/providers/implementations/AconexProvider';
import { BIM360Provider } from '../../src/providers/implementations/BIM360Provider';
import { ProcoreProvider } from '../../src/providers/implementations/ProcoreProvider';

describe('ProviderFactory', () => {
  let factory: ProviderFactory;

  beforeEach(() => {
    factory = new ProviderFactory();
  });

  describe('isSupported', () => {
    it('should return true for supported providers', () => {
      expect(factory.isSupported('bim360')).toBe(true);
      expect(factory.isSupported('procore')).toBe(true);
      expect(factory.isSupported('aconex')).toBe(true);
    });

    it('should return false for unsupported providers', () => {
      expect(factory.isSupported('invalid' as CDESource)).toBe(false);
      expect(factory.isSupported('' as CDESource)).toBe(false);
    });
  });

  describe('getProvider', () => {
    const projectId = 'P-12345';
    const apiKey = 'test-api-key';

    it('should create BIM360 provider instance', async () => {
      const provider = await factory.getProvider('bim360', projectId, apiKey);
      expect(provider).toBeInstanceOf(BIM360Provider);
    });

    it('should create Procore provider instance', async () => {
      const provider = await factory.getProvider('procore', projectId, apiKey);
      expect(provider).toBeInstanceOf(ProcoreProvider);
    });

    it('should create Aconex provider instance', async () => {
      const provider = await factory.getProvider('aconex', projectId, apiKey);
      expect(provider).toBeInstanceOf(AconexProvider);
    });

    it('should throw error for unsupported provider', async () => {
      await expect(
        factory.getProvider('invalid' as CDESource, projectId, apiKey)
      ).rejects.toThrow('Unsupported provider: invalid');
    });
  });
});