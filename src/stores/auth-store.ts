import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Database } from '../types/database';
import { supabase } from '../lib/supabase';

type StaffRow = Database['public']['Tables']['staff']['Row'];
type BranchRow = Database['public']['Tables']['branches']['Row'];

interface AuthState {
  session: any | null;
  staff: StaffRow | null;
  branch: BranchRow | null;
  isLoading: boolean;
  setSession: (session: any | null) => void;
  setStaff: (staff: StaffRow | null) => void;
  setBranch: (branch: BranchRow | null) => void;
  fetchProfile: (userId: string) => Promise<void>;
  signOut: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      session: null,
      staff: null,
      branch: null,
      isLoading: true,
      
      setSession: (session) => set({ session }),
      setStaff: (staff) => set({ staff }),
      setBranch: (branch) => set({ branch }),
      
      fetchProfile: async (userId: string) => {
        set({ isLoading: true });
        try {
          const { data, error: staffError } = await supabase
            .from('staff')
            .select('*')
            .eq('id', userId)
            .single();
            
          const staffData = data as StaffRow | null;

          if (staffError) throw staffError;
          set({ staff: staffData });
          
          if (staffData?.branch_id) {
            const { data: bData, error: branchError } = await supabase
              .from('branches')
              .select('*')
              .eq('id', staffData.branch_id)
              .single();
              
            const branchData = bData as BranchRow | null;

            if (!branchError && branchData) {
              set({ branch: branchData });
            }
          }
        } catch (error) {
          console.error("Error fetching profile:", error);
        } finally {
          set({ isLoading: false });
        }
      },
      
      signOut: async () => {
        await supabase.auth.signOut();
        set({ session: null, staff: null, branch: null });
      },
    }),
    {
      name: 'pos-auth-storage',
      partialize: (state) => ({ staff: state.staff, branch: state.branch }),
    }
  )
);
