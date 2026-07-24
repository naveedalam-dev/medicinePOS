export type StaffRole = 'owner' | 'manager' | 'pharmacist' | 'cashier';
export type PaymentMethod = 'cash' | 'card' | 'upi' | 'credit';
export type POStatus = 'draft' | 'sent' | 'received' | 'cancelled';
export type PaymentStatus = 'paid' | 'partial' | 'pending' | 'refunded';
export type ReturnReason = 'damaged' | 'expired' | 'patient_return' | 'dispensing_error';

// We'll generate the full database types using Supabase CLI later, 
// but here is a placeholder for the Database interface to make TS happy
export interface Database {
  public: {
    Tables: {
      staff: {
        Row: {
          id: string;
          branch_id: string;
          full_name: string;
          role: StaffRole;
          phone: string | null;
          email: string | null;
          is_active: boolean;
        };
      };
      branches: {
        Row: {
          id: string;
          name: string;
          address: string | null;
          phone: string | null;
          email: string | null;
          gstin: string | null;
        };
      };
      // Other tables will be added here via Supabase codegen
    };
  };
}
