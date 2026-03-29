export type CompanyStatus = 'approved' | 'pending' | 'rejected';
export type SourceType = 'admin' | 'user';

export type Company = {
  id: string;
  name: string;
  category: string;
  phone: string | null;
  address: string | null;
  latitude: number;
  longitude: number;
  status: CompanyStatus;
  source_type: SourceType;
  created_at: string;
};

export type CompanyInput = Omit<
  Company,
  'id' | 'created_at' | 'status' | 'source_type'
>;
