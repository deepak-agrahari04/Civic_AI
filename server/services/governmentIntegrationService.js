/**
 * Government Integration Architecture
 * Abstract contract and Mock implementation for prototype/college demo.
 * Keeps architecture ready for AuthorizedGovernmentIntegrationService (e.g. CPGRAMS, Municipal APIs)
 */

class GovernmentIntegrationService {
  async submitComplaint(complaintData) {
    throw new Error('Method submitComplaint() must be implemented.');
  }

  async getComplaintStatus(externalReferenceId) {
    throw new Error('Method getComplaintStatus() must be implemented.');
  }

  async updateComplaint(externalReferenceId, updateData) {
    throw new Error('Method updateComplaint() must be implemented.');
  }

  async getDepartment(departmentCode) {
    throw new Error('Method getDepartment() must be implemented.');
  }

  async getAuthority(authorityCode) {
    throw new Error('Method getAuthority() must be implemented.');
  }
}

class MockGovernmentIntegrationService extends GovernmentIntegrationService {
  constructor() {
    super();
    this.name = 'MockGovernmentIntegrationService';
    this.externalRecords = new Map();
  }

  async submitComplaint(complaintData) {
    const extRef = `GOV-${Date.now().toString().slice(-6)}-${Math.floor(1000 + Math.random() * 9000)}`;
    const record = {
      externalReferenceId: extRef,
      syncedAt: new Date(),
      status: 'ACKNOWLEDGED_BY_MUNICIPALITY',
      sourceComplaintId: complaintData.complaintId,
      department: complaintData.category || 'General Administration',
      authorityCode: 'GMMC-CENTRAL',
      message: 'Complaint successfully docketed in Mock Municipal Dispatch System',
    };
    this.externalRecords.set(extRef, record);
    return record;
  }

  async getComplaintStatus(externalReferenceId) {
    if (this.externalRecords.has(externalReferenceId)) {
      return this.externalRecords.get(externalReferenceId);
    }
    return {
      externalReferenceId,
      status: 'PROCESSING_IN_DISPATCH',
      lastUpdated: new Date(),
      message: 'Record retrieved from local civic mock registry',
    };
  }

  async updateComplaint(externalReferenceId, updateData) {
    const record = this.externalRecords.get(externalReferenceId) || {
      externalReferenceId,
      status: 'UPDATED',
    };
    const updated = {
      ...record,
      ...updateData,
      updatedAt: new Date(),
    };
    this.externalRecords.set(externalReferenceId, updated);
    return updated;
  }

  async getDepartment(departmentCode) {
    return {
      code: departmentCode,
      name: `Department of ${departmentCode}`,
      slaStandardHours: 48,
      isOperational: true,
      serviceProvider: 'Mock Civic Works Board',
    };
  }

  async getAuthority(authorityCode) {
    return {
      code: authorityCode,
      name: 'Greater Metro Municipal Corporation',
      jurisdiction: 'Metropolitan Area Zone 1-12',
      isIntegrationActive: true,
    };
  }
}

// Singleton export - can be swapped via environment variable in production
const govtService = new MockGovernmentIntegrationService();

module.exports = {
  GovernmentIntegrationService,
  MockGovernmentIntegrationService,
  govtService,
};
